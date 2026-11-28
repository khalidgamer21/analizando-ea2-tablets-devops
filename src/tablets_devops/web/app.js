// Las filas conservan los datos de la captura. Los filtros se combinan en el navegador.
const rows = [...document.querySelectorAll('tbody tr')];
const search = document.querySelector('#search');
const brand = document.querySelector('#brand');
const stock = document.querySelector('#stock');
const minimum = document.querySelector('#minimum');
const maximum = document.querySelector('#maximum');
const sort = document.querySelector('#sort');
const count = document.querySelector('#count');
const empty = document.querySelector('#empty');
const priceError = document.querySelector('#price-error');

function filterRows() {
  const term = search.value.trim().toLocaleLowerCase('es');
  const min = minimum.value === '' ? 0 : Number(minimum.value);
  const max = maximum.value === '' ? Infinity : Number(maximum.value);
  const invalidRange = min > max;
  priceError.hidden = !invalidRange;
  let visibleCount = 0;

  for (const row of rows) {
    const price = Number(row.dataset.price);
    const matches = !invalidRange
      && row.textContent.toLocaleLowerCase('es').includes(term)
      && (!brand.value || row.dataset.brand === brand.value)
      && (!stock.value || row.dataset.stock === stock.value)
      && price >= min && price <= max;
    row.hidden = !matches;
    if (matches) visibleCount += 1;
  }

  count.textContent = `${visibleCount} ${visibleCount === 1 ? 'referencia' : 'referencias'}`;
  empty.hidden = visibleCount !== 0 || invalidRange;
}

// Ordenar modifica el orden de presentación y conserva los filtros activos.
function sortRows() {
  const direction = sort.value === 'descending' ? -1 : 1;
  const ordered = [...rows].sort((a, b) => direction * (Number(a.dataset.price) - Number(b.dataset.price)));
  document.querySelector('tbody').append(...ordered);
}

for (const control of [search, brand, stock, minimum, maximum]) {
  control.addEventListener('input', filterRows);
}
sort.addEventListener('change', sortRows);
document.querySelector('#reset').addEventListener('click', () => {
  for (const control of [search, brand, stock, minimum, maximum]) control.value = '';
  sort.value = 'ascending';
  sortRows();
  filterRows();
  search.focus();
});

sortRows();
filterRows();
