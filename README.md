# Catálogo de tablets y automatización de la Unidad 3

[![CI y despliegue](https://github.com/khalidgamer21/analizando-ea2-tablets-devops/actions/workflows/cicd.yml/badge.svg)](https://github.com/khalidgamer21/analizando-ea2-tablets-devops/actions/workflows/cicd.yml)

## Introducción

Aplicación web de Marlon Monterrosa Muñoz para continuar las evidencias de las
Unidades 1 y 2. Permite explorar 80 referencias de tablets de Alkosto, combinar
filtros de marca, disponibilidad y presupuesto, ordenar precios y descargar el CSV.
El artículo central es la Redmi Pad 2 de 128 GB, SKU `6932554444525`.

La captura corresponde al **27 de octubre de 2026**. BeautifulSoup reproduce la
extracción desde los fragmentos HTML conservados con sus huellas SHA-256.
La versión 3 incorpora pruebas del navegador y publicación condicionada a sus resultados.

[Aplicación publicada](https://khalidgamer21.github.io/analizando-ea2-tablets-devops/)
· [Estado y versión](https://khalidgamer21.github.io/analizando-ea2-tablets-devops/health.json)
· [GitHub Actions](https://github.com/khalidgamer21/analizando-ea2-tablets-devops/actions)

## Instalación

Requisitos para el análisis y la construcción: Python 3.12 y Git.
Las pruebas web utilizan Node.js 24 y Chromium instalado por Playwright.

```bash
git clone https://github.com/khalidgamer21/analizando-ea2-tablets-devops.git
cd analizando-ea2-tablets-devops
python -m venv .venv
```

En Windows PowerShell, activar con `.venv\Scripts\Activate.ps1`.
En Linux o macOS, usar `source .venv/bin/activate`.

```bash
python -m pip install -r requirements-dev.txt
python -m pip install -e .
```

## Uso

```bash
python -m tablets_devops replay --output build/catalogo_tablets.csv
python -m tablets_devops build --output build/site
python -m http.server 8000 --directory build/site
```

Abrir `http://localhost:8000`. El CSV usa UTF-8 con BOM, punto y coma como
separador y coma decimal. Hay una fila por SKU y 15 columnas.

Para ejecutar en Jupyter o Google Colab, abrir
[Monterrosa_Marlon_Actividad_EA3.ipynb](notebooks/Monterrosa_Marlon_Actividad_EA3.ipynb).
El cuaderno instala dependencias cuando es necesario, reproduce la extracción,
ejecuta las pruebas de Python, construye la aplicación y genera el CSV.

## Pruebas

```bash
python -m ruff check .
python -m pytest --cov=tablets_devops --cov-report=term-missing
python scripts/smoke.py --directory build/site --expected-records 80
npm ci
npx playwright install --with-deps chromium
npm run test:web
```

Las pruebas web se ejecutan en Linux en GitHub Actions. Su servidor local utiliza
`python3`; en Windows se puede iniciar el servidor con `python` en otra terminal y
definir `$env:BASE_URL = 'http://localhost:8000/'` antes de ejecutar las pruebas.

La suite conserva los 32 casos Python y añade ocho casos de navegador. Se exige
aprobar las pruebas y superar 85 % de cobertura del paquete Python.

## Automatización

El [workflow cicd.yml](.github/workflows/cicd.yml) contiene tres trabajos.

1. `quality` instala Python y las dependencias, ejecuta Ruff y pytest, reproduce las
   fichas con BeautifulSoup, construye la aplicación y verifica sus recursos por HTTP.
2. `web` recupera la misma construcción y prueba con Chromium la búsqueda por SKU,
   los filtros combinados, el orden, los estados de error, el CSV y la vista móvil.
3. `deploy` espera ambos resultados. Al ejecutarse sobre `main`, publica el artefacto
   en GitHub Pages y comprueba los 80 registros y el SHA desplegado por HTTPS.

Los eventos `push`, `pull_request` hacia `main` y `workflow_dispatch` inician el
flujo. Los informes JUnit, cobertura, HTML del navegador y la construcción se
guardan como artefactos. pip y npm utilizan caché. Playwright ejecuta dos casos
en paralelo. La configuración cancela ejecuciones anteriores de una misma rama
de desarrollo y mantiene secuenciales las publicaciones de `main`.

[Explicación de cada paso y comando](docs/github_actions_ea3.md)

## Despliegue

El alojamiento real es GitHub Pages, configurado en **Settings → Pages → Source →
GitHub Actions**. El entorno se llama `github-pages` y publica la carpeta `build/site`
con `index.html` en la raíz. Las rutas de CSS, JavaScript y CSV son relativas para
funcionar bajo el subdirectorio del repositorio.

Las variables `PYTHON_VERSION`, `NODE_VERSION`, `EXPECTED_RECORDS` y `SITE_DIR`
están declaradas en YAML. `GITHUB_SHA` identifica la revisión y `PAGE_URL` recibe
la dirección devuelta por Pages. GitHub proporciona `GITHUB_TOKEN` temporalmente.
El trabajo de publicación recibe `pages:write` e `id-token:write`.

```bash
python scripts/smoke.py --url https://khalidgamer21.github.io/analizando-ea2-tablets-devops/ --expected-records 80
```

Para publicar un cambio, crear una rama `codex/...`, guardar commits descriptivos,
hacer push, abrir una propuesta hacia `main`, revisar los resultados e integrarla.
Cada integración válida se despliega automáticamente.

[Configuración, variables, comprobaciones y recuperación](docs/despliegue_ea3.md)

## Organización del proyecto

```text
.github/workflows/cicd.yml       Flujo CI/CD comentado
src/tablets_devops/              Extracción, validación, análisis y construcción
src/tablets_devops/web/          JavaScript y estilos de la aplicación
data/snapshot/                  Manifiesto y 80 fragmentos HTML de la Unidad 1
data/catalogo_tablets.csv        CSV de referencia
tests/                          Casos Python
e2e/catalogo.spec.js             Ocho casos del navegador
playwright.config.js            Entorno y reportes de las pruebas web
notebooks/                      Jupyter de la evidencia
docs/                           Automatización, despliegue y metodología
scripts/smoke.py                 Comprobación HTTP local o de la nube
```

## Continuidad y metodología

La [metodología documentada](docs/metodologia_ea3.md) conecta la comprensión del
problema y la preparación de datos de CRISP-DM con las pruebas y el despliegue.
Se conservan las etiquetas `ea1-base` y `v2.0.0`. La versión de esta evidencia es
`v3.0.0`. Los roles de desarrollo, revisión y operación se representan de forma
individual. El [ejercicio de recuperación de EA2](docs/ejercicio_recuperacion.md)
permanece disponible en el historial.
