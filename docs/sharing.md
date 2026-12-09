# Sharing — Next destination integration

The `@shirahcan/auth-service-nextjs/sharing` subpath ships the destination-side pieces of the cross-product handoff flow. It pairs with the PHP helper's `Sharing/` namespace on the backend (see auth-service-helper docs).

## Pieces

| Export | Where |
|---|---|
| `consumeHandoffToken({ token, backendUrl, serviceApiKey, internalToken })` | Server-side helper. Edge-safe (native fetch + AbortController). |
| `createHandoffRouteHandler(opts)` | Factory returning a Next 13+ App Router GET handler. |
| `multiAccountAutoAdd({ accountUuid, sessionToken, switcher, client, sendMessage })` | Browser primitive. |
| `HandoffLanding` | Drop-in client component for `/auth/handoff/landing/page.tsx`. |
| `useHandoffArrival()` | Hook that reads `?_toast=` once + scrubs the param. |
| `HandoffArrivalToast` | Inline toast banner that pairs with `useHandoffArrival`. |

## 1. Install the route handler

```ts
// src/app/auth/handoff/route.ts
import { createHandoffRouteHandler } from '@shirahcan/auth-service-nextjs/sharing';

export const dynamic = 'force-dynamic';

export const GET = createHandoffRouteHandler({
  backendUrl:    process.env.NEXT_PUBLIC_BACKEND_URL!,
  serviceApiKey: process.env.NEXT_SERVICE_API_KEY!,
  internalToken: process.env.NEXT_INTERNAL_TOKEN!,
});
```

Required env vars on the destination Next app:

| Var | Source |
|---|---|
| `NEXT_PUBLIC_BACKEND_URL` | Destination's own PHP backend base URL |
| `NEXT_SERVICE_API_KEY` | Destination's service-API key for auth-service |
| `NEXT_INTERNAL_TOKEN` | Shared secret between this Next server + its PHP backend |

The handler:
1. Reads `?token=` and `?next=`
2. Calls `consumeHandoffToken` → destination's PHP backend (`POST /api/v1/inbound/handoff/exchange`, the helper-mounted controller)
3. On success redirects to `/auth/handoff/landing?account_uuid=...&session_token=...&next=...&toast=...`
4. On failure redirects to `loginPath?error=handoff_<reason>`

## 2. Install the landing page

```tsx
// src/app/auth/handoff/landing/page.tsx
'use client';
import { HandoffLanding } from '@shirahcan/auth-service-nextjs/sharing';

export default function Page() {
  return <HandoffLanding />;
}
```

The landing component drives `multiAccountAutoAdd` (sends `ADD_ACCOUNT_WITH_TOKEN` to the auth-service iframe), awaits the OK ack, switches to the new account, then redirects to `${next}?_toast=Now+viewing+as+<name>`.

> **Requirements.** The landing route MUST be rendered inside `<AccountSwitcherProvider>`, **and** an `<AccountSwitcher>` iframe must be mounted somewhere in that tree (e.g. your app shell/header). The provider needs a registered iframe with a completed handshake to post the handoff message to. `HandoffLanding` polls for that readiness and only gives up — redirecting to `?error=handoff_provider_missing` — after `providerReadyTimeoutMs` (default 8000ms), so a brief async handshake won't race it.

## 3. Render the arrival toast

```tsx
// src/app/layout.tsx (or any always-mounted layout)
import { HandoffArrivalToast } from '@shirahcan/auth-service-nextjs/components';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html>
      <body>
        {children}
        <HandoffArrivalToast autoDismissMs={5000} />
      </body>
    </html>
  );
}
```

If you need raw access to the toast value (custom rendering), use `useHandoffArrival()` directly:

```tsx
const { toast, dismiss } = useHandoffArrival();
if (toast) return <MyCustomBanner message={toast} onClose={dismiss} />;
```

## Error redirects

The route handler redirects to `loginPath?error=handoff_<reason>` on failure. Reasons:

| Reason | Origin |
|---|---|
| `expired` | Auth-service returned 410 (token TTL elapsed) |
| `consumed` | 409 (token already redeemed) |
| `wrong_target` | 403 (token's target_service_id ≠ this destination) |
| `unknown` | 5xx or malformed response |
| `network` | Fetch threw or 5s timeout |
| `mismatch` | `multiAccountAutoAdd` received an OK ack with a different `accountUuid` |
| `provider_missing` | `<AccountSwitcherProvider>` is absent, or its postMessage client + iframe handshake didn't become ready within `providerReadyTimeoutMs` (default 8s) |
| `missing_params` | `account_uuid` or `session_token` is missing from the landing URL |
| `timeout` | The iframe was ready but didn't ack the handoff within the 5s window |

Surface these on your `/login` page however you like.

## Architecture

```
Source product                          Auth-service                       Destination product
─────────────                           ────────────                       ──────────────────

Sharing::shareUser()         ─────►    POST /user-shares
                                       (creates share row)

Sharing::mintHandoffToken()  ─────►    POST /handoff-tokens
                                       (returns redirect_url + token)

window.location = redirect_url ───────────────────────────────────────►   /auth/handoff?token=...
                                                                              │
                                                                              ▼
                                                                          createHandoffRouteHandler
                                                                              │
                                                                              ▼ (server)
                                                                          consumeHandoffToken
                                                                              │
                                                                              ▼ (HTTPS, X-API-KEY + X-Internal-Token)
                                                                          PHP backend POST /api/v1/inbound/handoff/exchange
                                                                              │
                                                                              ▼ (via HandoffTokenClient)
                                                                          POST /handoff-tokens/{token}/exchange ─► (returns user + session_token)
                                                                              │
                                                                              ▼
                                                                          302 → /auth/handoff/landing?...
                                                                              │
                                                                              ▼ (browser)
                                                                          HandoffLanding → multiAccountAutoAdd
                                                                              │
                                                                              ▼ (postMessage to auth-service iframe)
                                                                          ADD_ACCOUNT_WITH_TOKEN
                                                                              │
                                                                              ▼ (iframe writes cookie + acks)
                                                                          ADD_ACCOUNT_WITH_TOKEN_OK
                                                                              │
                                                                              ▼
                                                                          router.replace(next + ?_toast=...)
                                                                              │
                                                                              ▼
                                                                          HandoffArrivalToast renders "Now viewing as <name>"
```

## Tests

```bash
npx vitest run tests/unit/sharing/             # consumeHandoffToken + createHandoffRouteHandler + multiAccountAutoAdd
npx vitest run tests/unit/hooks/               # useHandoffArrival
npx vitest run tests/unit/lib/                 # message-protocol slugs
# (E2E Playwright suite for the full 2-tab redirect lives in Phase G2 — requires starter apps)
```

## `<PrepEmbed/>` — Prep–Sign–Promote iframe (v1.4)

For two-phase cross-product flows (sign-now, promote-after-payment), pair with the PHP helper's `Sharing::prepare`:

```tsx
import { PrepEmbed } from '@shirahcan/auth-service-nextjs/sharing';

// `prep` comes from your PHP backend's Sharing::prepare(...)
<PrepEmbed
  prepResult={prep}
  onSigned={({ prepId }) => continueCheckout(prepId)}
  onFailed={({ error }) => showSignError(error)}
  height={600}
/>
```

The component renders the peer's signing iframe and listens for the origin-validated `prep-signed` / `prep-sign-failed` postMessage events. On `onSigned`, your flow should: take payment, call `Sharing::shareUser` on the PHP backend (post-payment user-share creation), then call `Sharing::promote` to flip the peer's TEMP record into a permanent record.

Full pattern guide: **`auth-service-helper/docs/sharing-prep.md`**.

## References

- PHP helper Sharing/ guide: `auth-service-helper/docs/sharing.md`
- Prep–Sign–Promote guide: `auth-service-helper/docs/sharing-prep.md`
- Specs: `auth-service-helper/docs/superpowers/specs/2026-05-26-inter-product-communication-design.md` + `2026-05-27-prep-sign-promote-pattern.md`
