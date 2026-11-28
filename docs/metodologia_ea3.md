# Metodología y continuidad de las tres unidades

## Unidad 1 y BeautifulSoup

El catálogo de Alkosto contiene referencias de tablets e iPads. El artículo central
es la Redmi Pad 2 de 128 GB, SKU `6932554444525`. La captura del 27 de octubre de
2026 conserva 80 referencias, sus URL, fechas y fragmentos HTML con SHA-256.

El extractor analiza el HTML con BeautifulSoup y lxml. Lee el título y los microdatos
`itemprop` de SKU, marca y oferta. Valida precios positivos finitos y moneda COP,
reúne las filas en pandas y exporta a CSV. Los atributos deducidos del título se
conservan por separado de los microdatos de condición publicados por el comercio.

## Aplicación de CRISP DM

| Fase | Aplicación en este proyecto |
| --- | --- |
| Comprensión del negocio | Facilitar la consulta y comparación de publicaciones de tablets y mantener una aplicación verificable. |
| Comprensión de los datos | Identificar 80 SKU, 15 variables, precios COP, nueve marcas declaradas y fecha de captura. |
| Preparación | Comprobar las huellas HTML, limpiar espacios, tipar precios, validar campos esenciales y evitar duplicados. |
| Modelado | Calcular conteos y estadísticas descriptivas, y organizar filtros de consulta por precio, marca y disponibilidad. |
| Evaluación | Comparar con el CSV de la Unidad 1 y aprobar los casos de Python, navegador y acceso HTTP. |
| Despliegue | Publicar el artefacto comprobado en GitHub Pages y verificar la revisión servida. |

## Unidad 2 y control de versiones

Se mantienen los commits, ramas, propuestas y el ejercicio de reversión y conflicto
de EA2. La rama `codex/unidad3-automatizacion` agrupa las mejoras de esta actividad.
La entrega es individual y el estudiante representa desarrollo, revisión y operación.

## Unidad 3 y automatización

GitHub Actions reproduce la extracción sobre los HTML conservados, valida datos,
ejecuta pruebas de Python y de navegador, construye la aplicación y la publica.
Playwright comprueba las funciones del catálogo web. La metodología de scraping
del comercio continúa siendo BeautifulSoup.

Los registros de disponibilidad y precio pertenecen a la captura original. Los SKU
representan referencias comerciales. La marca declarada ALKOSTO y los títulos
reacondicionados requieren interpretación de la ficha. Se conservan para permitir
revisión y futuras comparaciones de datos fechados en la actividad de cierre.
