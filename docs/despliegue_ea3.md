# Despliegue de la aplicación de tablets

## Entorno en la nube

El repositorio público es `khalidgamer21/analizando-ea2-tablets-devops` y la rama
de producción es `main`. Se continúa el alojamiento usado en la Unidad 2.
La dirección pública es https://khalidgamer21.github.io/analizando-ea2-tablets-devops/.

En Settings → Pages la fuente se configura como GitHub Actions. El workflow usa
el entorno `github-pages`. La carpeta publicada es `build/site` y contiene el
documento inicial `index.html`, `styles.css`, `app.js`, el CSV, `summary.json`,
`health.json` y `.nojekyll`. El navegador ejecuta los filtros sobre los datos
incluidos en el HTML. Python se utiliza durante la construcción y la validación.

Las rutas de los recursos son relativas. Esto permite servir el proyecto en el
subdirectorio `/analizando-ea2-tablets-devops/`. GitHub administra el alojamiento
estático y su acceso HTTPS. Los recursos pueden distribuirse y almacenarse en
caché. La capacidad y los límites de servicio corresponden al plan de GitHub Pages.

## Variables del workflow

| Variable | Valor o procedencia | Uso |
| --- | --- | --- |
| PYTHON_VERSION | 3.12 | Entorno de análisis y comprobación HTTP. |
| NODE_VERSION | 24 | Entorno de Playwright. |
| EXPECTED_RECORDS | 80 | Comprobar el tamaño esperado de la captura. |
| SITE_DIR | build/site | Construcción y descarga del artefacto. |
| GITHUB_SHA | Contexto de GitHub | Identificar la revisión publicada. |
| GITHUB_SERVER_URL, GITHUB_REPOSITORY y GITHUB_RUN_ID | Contexto de GitHub | Registrar el enlace de ejecución en health.json. |
| EXPECTED_COMMIT | github.sha | Validar la revisión desde Playwright. |
| PAGE_URL | Salida de deploy-pages | Consultar la publicación real. |
| BASE_URL | Opcional en Playwright | Usar un servidor ya iniciado o la URL pública. |

## Permisos y autenticación

`contents: read` permite descargar el código. El trabajo deploy añade
`pages: write` para publicar e `id-token: write` para la identidad temporal
utilizada por Pages. GitHub entrega `GITHUB_TOKEN` durante la ejecución.
Las credenciales se mantienen en el contexto administrado por GitHub.
La aplicación pública distribuye datos de productos y recursos estáticos.

## Comprobación posterior

```bash
python scripts/smoke.py --url https://khalidgamer21.github.io/analizando-ea2-tablets-devops/ --expected-records 80 --commit SHA_ESPERADO --attempts 12
```

Sustituir `SHA_ESPERADO` por la revisión real. El comprobador exige estado `ok`,
80 registros y la revisión indicada en health.json. También descarga HTML, CSV,
CSS y JavaScript mediante HTTP 200. En Actions se conserva el resultado y la
duración conjunta de las cinco solicitudes.

## Recuperación

Para una regresión del código, crear una rama desde `main`, ejecutar
`git revert SHA_DEL_CAMBIO`, guardar el commit y abrir una propuesta. Al pasar
las pruebas e integrarse la corrección, Actions publica la revisión recuperada.
Las etiquetas `v2.0.0` y `v3.0.0` permiten localizar las entregas del curso.

Si Pages informa que falta un artefacto, revisar primero los pasos de construcción,
subida y descarga. Si la subida terminó correctamente y el fallo es temporal,
reintentar la ejecución completa desde Actions para regenerar sus artefactos.
Si la comprobación encuentra una revisión anterior, esperar sus reintentos y
consultar el historial de Deployments y health.json.
