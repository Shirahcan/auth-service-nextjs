/**
 * Playwright `page.route` interceptors that stand in for the source +
 * destination PHP backends during the E2E handoff spec. Keeps the test
 * hermetic — no live auth-service / PHP required.
 */
import type { Page } from '@playwright/test';

const HANDOFF_TOKEN = 'tok_e2e_' + 'a'.repeat(40);
const TARGET_USER = {
  uuid: '66666666-6666-6666-6666-666666666666',
  name: 'Jane Student',
  email: 'jane@example.test',
};
const SESSION_TOKEN = 'sess_e2e_' + 'b'.repeat(40);

export async function mockSourceBackend(page: Page) {
  // Studendly-stub's `/api/sharing/mint-handoff` proxies the handoff mint;
  // the stub redirects to portify's /auth/handoff with the token.
  await page.route('**/api/sharing/mint-handoff*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        token: HANDOFF_TOKEN,
        redirect_url:
          'http://localhost:8102/auth/handoff?token=' + HANDOFF_TOKEN + '&next=/cases/abc',
        expires_at: new Date(Date.now() + 60_000).toISOString(),
      }),
    });
  });
}

export async function mockDestinationBackend(page: Page) {
  // Portify-stub's PHP backend response for the helper-mounted
  // /api/v1/inbound/handoff/exchange controller.
  await page.route('**/api/v1/inbound/handoff/exchange*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        user: TARGET_USER,
        session_token: SESSION_TOKEN,
        share_id: '55555555-5555-5555-5555-555555555555',
        next_path: '/cases/abc',
      }),
    });
  });
}
