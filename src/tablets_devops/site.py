"""Publicación estática del análisis, con datos y versión comprobables."""

import json
from datetime import datetime, timezone
from html import escape
from pathlib import Path

import pandas as pd

from tablets_devops import __version__
from tablets_devops.analysis import summarize
from tablets_devops.data import save_csv, validate_dataset


def cop(value: float) -> str:
    return "$" + f"{value:,.0f}".replace(",", ".")


def build_site(frame: pd.DataFrame, output: Path, commit: str = "local", run_url: str = "") -> dict:
    """Genera una publicación sin llamadas al comercio durante CI."""
    quality = validate_dataset(frame, minimum_rows=50)
    summary = summarize(frame)
    output.mkdir(parents=True, exist_ok=True)
    health = {"status": "ok", "version": __version__, "commit": commit, "run_url": run_url,
              "records": len(frame), "generated_utc": datetime.now(timezone.utc).isoformat(),
              "capture_start": summary["capture_start"], "capture_end": summary["capture_end"],
              "quality": quality}
    for filename, data in [("health.json", health), ("summary.json", summary)]:
        (output / filename).write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    save_csv(frame, output / "catalogo_tablets.csv")
    rows = []
    for _, row in frame.iterrows():
        stock = "Disponible" if row["Disponibilidad"] == "InStock" else "Sin existencias"
        rows.append(
            f'<tr data-brand="{escape(str(row["Marca"]))}" data-stock="{escape(str(row["Disponibilidad"]))}" '
            f'data-price="{row["Precio_COP"]}"><td><a href="{escape(str(row["URL"]))}" target="_blank" rel="noopener noreferrer">'
            f'{escape(str(row["Nombre"]))}</a><small>SKU {escape(str(row["SKU"]))}</small></td>'
            f'<td>{escape(str(row["Marca"]))}</td><td class="money">{cop(row["Precio_COP"])}</td>'
            f'<td><span class="stock {"available" if stock == "Disponible" else "empty"}">{stock}</span></td></tr>'
        )
    options = "".join(f'<option>{escape(str(brand))}</option>' for brand in sorted(frame["Marca"].unique()))
    bars = "".join(
        f'<div class="bar-row"><span>{escape(item["brand"])}</span><div class="track"><div style="width:{item["count"]/len(frame)*100:.2f}%"></div></div><b>{item["count"]}</b></div>'
        for item in summary["by_brand"]
    )
    html = f'''<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Catálogo de tablets · Unidad 3</title><link rel="stylesheet" href="styles.css"><script defer src="app.js"></script></head>
<body><header><div class="wrap"><div class="eyebrow">ANÁLISIS DE DATOS · EVIDENCIA 3</div><h1>El catálogo de tablets,<br>en una sola vista.</h1>
<p>{len(frame)} referencias de Alkosto para comparar precios publicados, marcas y disponibilidad.</p>
<div class="source">Captura del 27 de octubre de 2026 · Artículo central: Redmi Pad 2 de 128 GB</div></div></header>
<main class="wrap"><section class="metrics" aria-label="Resumen del catálogo">
<article><span>Referencias</span><strong>{summary["records"]}</strong><small>SKU únicos</small></article>
<article><span>Marcas declaradas</span><strong>{summary["brands"]}</strong><small>Según las fichas</small></article>
<article><span>Disponibles</span><strong>{summary["in_stock"]}</strong><small>En la captura original</small></article>
<article><span>Precio mediano</span><strong>{cop(summary["median_cop"])}</strong><small>Pesos colombianos</small></article></section>
<section class="panel"><div class="section-heading"><div><h2>Explorar las referencias</h2><p>Filtra la tabla o descarga los datos completos.</p></div>
<a class="button" href="catalogo_tablets.csv" download>Descargar CSV</a></div>
<div class="filters"><label>Buscar<input id="search" type="search" placeholder="Nombre o SKU"></label>
<label>Marca<select id="brand" aria-label="Marca"><option value="">Todas las marcas</option>{options}</select></label>
<label>Disponibilidad<select id="stock" aria-label="Disponibilidad"><option value="">Todos los estados</option><option value="InStock">Disponible</option><option value="OutOfStock">Sin existencias</option></select></label>
<label>Precio mínimo COP<input id="minimum" type="number" min="0" step="1" inputmode="numeric" placeholder="Desde"></label>
<label>Precio máximo COP<input id="maximum" type="number" min="0" step="1" inputmode="numeric" placeholder="Hasta"></label>
<label>Ordenar por precio<select id="sort" aria-label="Ordenar por precio"><option value="ascending">Menor primero</option><option value="descending">Mayor primero</option></select></label>
<button id="reset" type="button">Limpiar filtros</button></div>
<p id="count" class="count" aria-live="polite">{len(frame)} referencias</p>
<p id="price-error" class="filter-message" role="alert" hidden>El precio mínimo debe ser menor o igual al máximo.</p>
<p id="empty" class="filter-message" role="status" hidden>No hay referencias con estos filtros. Puedes limpiar los filtros para ver el catálogo completo.</p>
<div class="table-scroll"><table><thead><tr><th>Artículo</th><th>Marca</th><th>Precio COP</th><th>Disponibilidad</th></tr></thead><tbody>{"".join(rows)}</tbody></table></div></section>
<section class="panel comparison"><div><h2>Referencias por marca declarada</h2><p>Las variantes de color y capacidad pueden tener SKU distintos.</p>{bars}</div>
<aside><h2>Cómo leer estos datos</h2><p>Los precios y estados corresponden a la fecha de captura. La publicación no realiza una nueva consulta al comercio.</p>
<p>En algunas fichas reacondicionadas aparece Alkosto como marca. La condición publicada y la descripción del título se conservan por separado en el CSV.</p>
<p>Este conjunto permite comparar publicaciones; no contiene unidades vendidas.</p></aside></section>
</main><footer class="wrap">Marlon Monterrosa · Unidad 3 · BeautifulSoup · Versión {escape(commit[:12])}<br>
<a href="health.json">Estado de la publicación</a> · <a href="summary.json">Resumen de los datos</a></footer></body></html>'''
    (output / "index.html").write_text(html, encoding="utf-8")
    (output / "styles.css").write_bytes(Path(__file__).with_name("web").joinpath("styles.css").read_bytes())
    (output / "app.js").write_bytes(Path(__file__).with_name("web").joinpath("app.js").read_bytes())
    (output / ".nojekyll").write_text("", encoding="utf-8")
    return health

