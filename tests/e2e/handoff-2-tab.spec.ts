/**
 * End-to-end Playwright spec for the cross-product handoff flow.
 *
 * Status: SCAFFOLD — requires the starter-app harness (H2 follow-up) to boot
 * two Next servers (`studendly-stub` on :8101, `portify-stub` on :8102). The
 * scenario below mirrors the production journey:
 *
 *   1. User opens studendly-stub /
 *   2. Clicks "Continue to Portify" → studendly mints a handoff token
 *      (mock: page.route intercepts /api/sharing/mint-handoff)
 *   3. Browser follows redirect to portify-stub /auth/handoff?token=...
 *   4. /auth/handoff (createHandoffRouteHandler) POSTs to portify's PHP
 *      backend /api/v1/inbound/handoff/exchange (mock: page.route)
 *   5. Server-side helper returns {user, session_token, share_id, next_path}
 *   6. 302 → /auth/handoff/landing?account_uuid=...&session_token=...
 *   7. <HandoffLanding> drives multiAccountAutoAdd:
 *        a. postMessage ADD_ACCOUNT_WITH_TOKEN to the auth-service iframe
 *        b. iframe redeems sessionToken + ACKs OK
 *        c. switcher.switchAccount(uuid) fires
 *   8. router.replace('/cases/abc?_toast=Now+viewing+as+Jane+Doe')
 *   9. /cases/abc renders + HandoffArrivalToast shows the banner
 *
 * Assertions:
 *  - Final URL is /cases/abc (next param honored, _toast scrubbed by the hook)
 *  - Toast banner text == "Now viewing as Jane Student"
 *  - Destination's session cookie is set
 *  - Account switcher list shows Jane Student selected
 */
import { test, expect } from '@playwright/test';
import { mockSourceBackend, mockDestinationBackend } from './helpers/mockBackends';

test.describe.skip('cross-product handoff (2-tab)', () => {
  test('Studendly → Portify redirect arrives logged in', async ({ page }) => {
    await mockSourceBackend(page);
    await mockDestinationBackend(page);

    // Open source product
    await page.goto('http://localhost:8101/');

    // CTA on source
    await page.click('text=Continue to Portify');

    // Wait for destination to land on /cases/abc (post-handoff redirect)
    await page.waitForURL('http://localhost:8102/cases/abc**', { timeout: 30_000 });

    // Toast banner is visible
    const toast = page.getByRole('status').filter({ hasText: /Now viewing as/ });
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Jane Student');

    // _toast param has been scrubbed by useHandoffArrival
    expect(page.url()).not.toContain('_toast=');

    // Account switcher shows the new account
    // (relies on the starter app rendering an <AccountSwitcher> in the top nav)
    await expect(page.getByText('Jane Student')).toBeVisible();
  });

  test('expired token redirects to /login?error=handoff_expired', async ({ page }) => {
    await page.route('**/api/v1/inbound/handoff/exchange*', (route) =>
      route.fulfill({ status: 410, body: JSON.stringify({ error: 'expired' }) }),
    );
    await page.goto('http://localhost:8102/auth/handoff?token=tok_expired&next=/cases/abc');
    await page.waitForURL(/\/login\?error=handoff_expired/, { timeout: 10_000 });
  });

  test('missing token redirects to /login', async ({ page }) => {
    await page.goto('http://localhost:8102/auth/handoff');
    await page.waitForURL(/\/login(\?|$)/, { timeout: 10_000 });
  });
});
