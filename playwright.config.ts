import { defineConfig, devices } from '@playwright/test';

/** Read by `bonker test`, which is what `pnpm e2e` runs, and by Playwright as it is. Build first: the pages load dist/ and site/out. */
const PORT = Number(process.env.PORT ?? 4179);

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  // A machine without a graphics card draws a cockpit in seconds. A limit costs nothing while a test passes.
  timeout: 90_000,
  expect: { timeout: 15_000 },
  use: { baseURL: `http://127.0.0.1:${PORT}`, viewport: { width: 1280, height: 800 } },
  webServer: { command: 'node scripts/dev.mjs', url: `http://127.0.0.1:${PORT}/tests/e2e/blank.html`, env: { PORT: String(PORT) }, reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' }, testIgnore: /touch\.spec\.ts/ },
    { name: 'webkit', use: { browserName: 'webkit' }, testIgnore: /touch\.spec\.ts/ },
    { name: 'firefox', use: { browserName: 'firefox' }, testIgnore: /touch\.spec\.ts/ },
    { name: 'touch', use: { ...devices['Pixel 7'], browserName: 'chromium' }, testMatch: /touch\.spec\.ts/ },
  ],
});
