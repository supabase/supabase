import { defineConfig } from '@playwright/test'

const IS_CI = !!process.env.CI

// One worker is enough for a typical change. Past 20 pages the link check gets three,
// the same as the Studio suite.
const PAGE_COUNT = (process.env.DOCS_E2E_PAGE_PATHS ?? '')
  .split(/[\n,]/)
  .filter((path) => path.trim()).length

export default defineConfig({
  testDir: './features',
  testMatch: /.*\.spec\.ts/,
  timeout: 60_000,
  forbidOnly: IS_CI,
  retries: IS_CI ? 2 : 0,
  expect: {
    timeout: 15_000,
  },
  fullyParallel: false,
  workers: PAGE_COUNT > 20 ? 3 : 1,
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3001',
    browserName: 'chromium',
    headless: true,
    navigationTimeout: 30_000,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'off',
    extraHTTPHeaders: process.env.VERCEL_AUTOMATION_BYPASS_SECRET
      ? {
          'x-vercel-protection-bypass': process.env.VERCEL_AUTOMATION_BYPASS_SECRET,
          'x-vercel-set-bypass-cookie': 'true',
        }
      : undefined,
  },
  projects: [
    {
      name: 'Features',
      testDir: './features',
      testMatch: /.*\.spec\.ts/,
      use: {
        browserName: 'chromium',
      },
    },
  ],
  reporter: IS_CI
    ? [['list'], ['html', { open: 'never', outputFolder: './playwright-report' }]]
    : [
        ['list'],
        ['html', { open: 'never', outputFolder: './playwright-report' }],
        ['json', { outputFile: './test-results/test-results.json' }],
      ],
  outputDir: './test-results',
})
