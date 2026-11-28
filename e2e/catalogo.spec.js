const { test, expect } = require('@playwright/test');
const { readFile } = require('node:fs/promises');

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('presenta las 80 referencias y la versión de la Unidad 3', async ({ page, request }) => {
  await expect(page).toHaveTitle('Catálogo de tablets · Unidad 3');
  await expect(page.locator('tbody tr:visible')).toHaveCount(80);
  const response = await request.get('health.json');
  expect(response.ok()).toBeTruthy();
  const health = await response.json();
  expect(health.version).toBe('3.0.0');
  expect(health.records).toBe(80);
  if (process.env.EXPECTED_COMMIT) expect(health.commit).toBe(process.env.EXPECTED_COMMIT);
});

test('encuentra el artículo central por SKU y usa el singular', async ({ page }) => {
  await page.getByLabel('Buscar', { exact: true }).fill('6932554444525');
  await expect(page.locator('#count')).toHaveText('1 referencia');
  await expect(page.locator('tbody tr:visible')).toHaveCount(1);
  await expect(page.locator('tbody tr:visible')).toContainText('$699.030');
});

test('combina marca disponibilidad y presupuesto', async ({ page }) => {
  await page.getByLabel('Marca', { exact: true }).selectOption('XIAOMI');
  await page.getByLabel('Disponibilidad', { exact: true }).selectOption('InStock');
  await expect(page.locator('tbody tr:visible')).toHaveCount(2);
  await page.getByLabel('Precio máximo COP', { exact: true }).fill('800000');
  await expect(page.locator('tbody tr:visible')).toHaveCount(1);
  await expect(page.locator('tbody tr:visible')).toContainText('6932554444525');
});

test('ordena el precio en ambos sentidos', async ({ page }) => {
  await expect(page.locator('tbody tr:visible').first()).toContainText('$389.900');
  await page.getByLabel('Ordenar por precio', { exact: true }).selectOption('descending');
  await expect(page.locator('tbody tr:visible').first()).toContainText('$12.629.010');
});

test('informa cero resultados y restablece el catálogo', async ({ page }) => {
  await page.getByLabel('Buscar', { exact: true }).fill('SKU_INEXISTENTE');
  await expect(page.locator('#empty')).toBeVisible();
  await expect(page.locator('#count')).toHaveText('0 referencias');
  await page.getByRole('button', { name: 'Limpiar filtros', exact: true }).click();
  await expect(page.locator('tbody tr:visible')).toHaveCount(80);
  await expect(page.locator('#empty')).toBeHidden();
});

test('explica el intervalo de precios invertido', async ({ page }) => {
  await page.getByLabel('Precio mínimo COP', { exact: true }).fill('900000');
  await page.getByLabel('Precio máximo COP', { exact: true }).fill('800000');
  await expect(page.locator('#price-error')).toBeVisible();
  await expect(page.locator('tbody tr:visible')).toHaveCount(0);
  await page.getByLabel('Precio mínimo COP', { exact: true }).fill('0');
  await expect(page.locator('#price-error')).toBeHidden();
  expect(await page.locator('tbody tr:visible').count()).toBeGreaterThan(0);
});

test('descarga un CSV con las 80 filas y sus encabezados', async ({ page }) => {
  const downloading = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Descargar CSV', exact: true }).click();
  const download = await downloading;
  const csv = await readFile(await download.path(), 'utf8');
  const lines = csv.trim().split(/\r?\n/);
  expect(lines).toHaveLength(81);
  expect(lines[0]).toContain('SKU;Nombre;Marca;Precio_COP');
  expect(csv).toContain('6932554444525');
});

test('permite buscar desde una pantalla móvil', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByLabel('Buscar', { exact: true }).fill('6932554444525');
  await expect(page.locator('#count')).toHaveText('1 referencia');
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(390);
});
