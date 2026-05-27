import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright config for the cross-product handoff E2E suite.
 *
 * Webservers (studendly-stub @ 8101, portify-stub @ 8102) are NOT wired in
 * yet — the starter-app harness for them lands in H2 follow-up work. Run
 * the suite locally only after `npm run start:source` + `npm run start:destination`
 * are available, OR set `--reporter=list --grep` to scope.
 */
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  fullyParallel: false,
  use: {
    trace: 'on-first-retry',
    headless: true,
  },
  // webServer config intentionally omitted — see comment above.
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
