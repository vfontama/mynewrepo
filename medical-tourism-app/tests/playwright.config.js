const { defineConfig, devices } = require('playwright/test');

const PORT = 8123;
// Data and release checks don't depend on the phone, so they run once.
const once = /(data|release)\.spec\.js/;

module.exports = defineConfig({
  testDir: '.',
  outputDir: './.output',
  fullyParallel: true,
  workers: 4,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 5_000 },
  reporter: [['line'], ['json', { outputFile: '.output/results.json' }]],
  use: { baseURL: `http://localhost:${PORT}`, trace: 'off', actionTimeout: 8_000, timezoneId: 'Africa/Lagos', locale: 'en-NG' },
  // Tests the committed build in /docs, which is what GitHub Pages serves.
  webServer: { command: `python3 -m http.server ${PORT} --directory ../../docs`, port: PORT, reuseExistingServer: true },
  projects: [
    { name: 'Android', use: { ...devices['Pixel 7'] }, testIgnore: once },
    { name: 'iPhone', use: { ...devices['iPhone 14'], browserName: 'chromium' }, testIgnore: once },
    { name: 'Once', testMatch: once },
  ],
});
