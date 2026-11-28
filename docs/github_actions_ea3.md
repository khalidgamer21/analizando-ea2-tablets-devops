# Automatización de la Unidad 3

## Componentes y ejecución

Un workflow es el archivo YAML completo. Los trabajos `quality`, `web` y `deploy`
se ejecutan en máquinas Ubuntu 24.04 administradas por GitHub. Cada trabajo
contiene pasos `steps`; un paso ejecuta un comando con `run` o reutiliza una
acción con `uses`. Las acciones se fijan a su SHA completo en el archivo.

`push` comprueba los cambios publicados en ramas o etiquetas. `pull_request`
comprueba propuestas dirigidas a `main`. `workflow_dispatch` permite iniciar otra
ejecución desde Actions. La expresión de despliegue requiere `refs/heads/main`
y un evento diferente de `pull_request`.

## Trabajo quality

1. `checkout` descarga el código de la revisión que disparó la ejecución.
2. `setup-python` selecciona Python 3.12 y reutiliza la caché de pip, cuya clave
   depende de las dependencias declaradas.
3. `python -m pip install -r requirements-dev.txt` instala las versiones fijadas.
   `python -m pip install -e .` permite ejecutar el paquete como módulo.
4. `python -m ruff check .` aplica las reglas configuradas en `pyproject.toml`.
5. `python -m pytest -q --cov=tablets_devops --cov-report=term-missing
   --cov-report=xml --junitxml=build/tests.xml` comprueba los 32 casos Python.
   `fail_under = 85` hace fallar el trabajo cuando la cobertura resulta insuficiente.
6. `python -m tablets_devops build --output "$SITE_DIR" --commit "$GITHUB_SHA"
   --run-url "$GITHUB_SERVER_URL/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID"`
   verifica los fragmentos, ejecuta BeautifulSoup y genera CSV, HTML, CSS, JavaScript
   y JSON. Cada publicación identifica el commit y la ejecución que la construyó.
7. `python scripts/smoke.py --directory "$SITE_DIR" --expected-records
   "$EXPECTED_RECORDS" --commit "$GITHUB_SHA"` inicia un servidor local temporal
   y comprueba estado, revisión y cinco recursos por HTTP.
8. `upload-artifact` conserva JUnit y cobertura incluso si una prueba falla mediante
   `if: always()`. Otro paso guarda `site-preview` cuando la construcción es válida.

## Trabajo web

1. `needs: quality` espera que se aprueben las comprobaciones de Python.
2. `checkout` y `setup-node` preparan el código y Node.js 24 con caché de npm.
3. `download-artifact` recupera `site-preview` en `build/site`.
4. `npm ci` instala exactamente lo indicado por `package-lock.json`.
5. `npx playwright install --with-deps chromium` instala Chromium y sus dependencias
   de sistema en el ejecutor efímero.
6. `npm run test:web` ejecuta los ocho casos. La configuración inicia el servidor
   `python3 -m http.server 8000 --bind 127.0.0.1 --directory build/site`.
   `EXPECTED_COMMIT` exige que health.json corresponda a la revisión probada.
7. Dos trabajadores ejecutan casos independientes en paralelo. Un caso fallido tiene
   un reintento y conserva su traza. `web-test-results` guarda JUnit y el informe HTML.

## Trabajo deploy

1. `needs: [quality, web]` exige la aprobación de ambos trabajos.
2. La condición `if` restringe la publicación a `main`. El entorno `github-pages`
   muestra la dirección de la aplicación en la sección Deployments del repositorio.
3. `checkout` y `setup-python` preparan el comprobador HTTP.
4. `download-artifact` recupera la construcción probada. El despliegue utiliza esa
   misma salida y conserva su SHA.
5. `configure-pages` lee la configuración del alojamiento del repositorio.
6. `upload-pages-artifact` empaqueta el directorio estático.
7. `deploy-pages` solicita la publicación con los permisos y el token temporal de GitHub.
8. `python scripts/smoke.py --url "$PAGE_URL" --expected-records "$EXPECTED_RECORDS"
   --commit "$GITHUB_SHA" --attempts 12` verifica el sitio público. Los reintentos
   permiten esperar la propagación de la nueva revisión. Se registra la duración
   conjunta de las cinco consultas.

## Optimización y control de fallos

La aplicación se construye una vez y se comparte como artefacto. pip y npm
reutilizan cachés y Chromium usa dos trabajadores para los casos independientes.
Los límites de tiempo son diez minutos para quality y web, y cinco para deploy.
La validación usa la captura fechada y sus SHA-256 para mantener resultados
comparables entre ejecuciones.

Un fallo de datos, pruebas o cobertura detiene las etapas dependientes. Los logs
permiten localizar el paso y la revisión afectados. Una corrección se tramita por
otra rama y propuesta. Los fallos temporales del servicio pueden reintentarse
desde Actions tras revisar sus registros.
