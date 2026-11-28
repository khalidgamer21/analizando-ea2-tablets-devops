const { defineConfig, devices } = require('@playwright/test');

// BASE_URL permite aplicar los mismos casos al sitio local o a GitHub Pages.
const baseURL = process.env.BASE_URL || 'http://127.0.0.1:8000/';
module.exports = defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['junit', { outputFile: 'test-results/web.xml' }],
  ],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: process.env.BASE_URL ? undefined : {
    command: 'python3 -m http.server 8000 --bind 127.0.0.1 --directory build/site',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
