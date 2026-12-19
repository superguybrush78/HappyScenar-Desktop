import { defineConfig } from '@playwright/test';

// Smoke tests HappyScenar — Phase 0 du plan de refactoring.
// La webview est servie en statique (npx serve web) :
//   npx serve web -l 8080 &
//   HAPPYSCENAR_URL=http://localhost:8080 npx playwright test
export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  fullyParallel: false,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: process.env.HAPPYSCENAR_URL || 'http://localhost:8080',
    headless: true,
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
  ],
});
