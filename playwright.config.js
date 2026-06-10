import { defineConfig } from '@playwright/test'

process.loadEnvFile('.env.local')

export default defineConfig({
  testDir: './e2e',

  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report' }]
  ],

  use: {
    baseURL: 'http://localhost:5173',
    headless: false,
    browserName: 'chromium',
  },

  projects: [
    {
      name: 'auth',
      testMatch: '**/auth.spec.js',
    },
    {
      name: 'others',
      testIgnore: '**/auth.spec.js',
      dependencies: ['auth'],
    },
    {
      name: 'solo',
      testIgnore: '**/auth.spec.js',
    },
  ],

  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 30000
  }
})