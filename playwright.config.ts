import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration.
 *
 * Notes on responsible-load defaults (per project brief):
 * - workers capped at 2 to avoid hammering live sites
 * - retries kept to 1; we want flake visibility, not blind re-runs
 * - timeouts generous to tolerate slow public infra
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 2,
  timeout: 60_000,
  expect: { timeout: 10_000 },

  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],

  use: {
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    ignoreHTTPSErrors: true,
    viewport: { width: 1440, height: 900 },
  },

  projects: [
    {
      name: 'chromium-desktop',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile-web-chrome',
      use: { ...devices['Pixel 7'] },
      testMatch: /.*\.mobile-web\.spec\.ts/,
    },
  ],
});
