// playwright.config.js
import { defineConfig, devices } from '@playwright/test';

const withCoverage = process.env.VITE_COVERAGE === 'true';

export default defineConfig({
  testDir: './tests',
  testMatch: /.*\.spec\.js/,         // ignore coverage-fixture.js
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['list'],
  ],
  use: {
    baseURL: 'http://localhost:3001',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: withCoverage ? 'npm run dev:coverage' : 'npm run dev',
    url: 'http://localhost:3001',
    reuseExistingServer: !process.env.CI,
    timeout: 60000,
  },
});
