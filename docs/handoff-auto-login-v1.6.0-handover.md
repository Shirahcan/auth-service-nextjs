# Handover — Cross-Product Auto-Login Fix (`@benbraide/auth-service-nextjs` v1.6.0)

**Audience:** the Studendly/Portify dev and any agent they hand this to.
**Date:** 2026-06-01
**Package fix status:** ✅ implemented + committed on `auth-service-nextjs@main` (commit `22ee4b7`), version bumped `1.5.0 → 1.6.0`. **Pending `npm publish`.**
**Auth-service iframe:** ✅ already correct — **do not modify it.**

> This document explains exactly what was wrong, what changed inside the package, and the concrete steps the **destination product (Portify)** and **source product (Studendly)** must take to make Studendly → Portify auto-login work end-to-end. Every package claim here was verified against the real source on both sides (the npm package *and* the deployed auth-service iframe).

---

## 0. TL;DR — action checklist

For an agent: work top-to-bottom, check each box, run the verification in §6 before declaring done.

**Package owner (already done — verify only):**
- [x] Fix 4 bugs + timing race in `auth-service-nextjs` (see §2).
- [ ] **Publish:** `git push` then `npm run upload` (`npm publish --access public`). `prepublishOnly` rebuilds `dist/`.

**Destination product — Portify (the side that auto-logs-in):**
- [ ] Upgrade dependency to `@benbraide/auth-service-nextjs@^1.6.0` and reinstall.
- [ ] Confirm the `/auth/handoff` **route handler** is installed (§4.2).
- [ ] Confirm the `/auth/handoff/landing` **page** renders `<HandoffLanding />` (§4.3).
- [ ] **Critical:** ensure the landing route is rendered **inside `<AccountSwitcherProvider>`** *and* that an **`<AccountSwitcher>` iframe is mounted in that tree** (§4.4). This is the most common remaining failure.
- [ ] Verify the three server env vars exist (§4.2).
- [ ] Run the end-to-end verification (§6).

**Source product — Studendly (the side with the "Open Portify" button):**
- [ ] No package code change needed for the *send* (handoff is minted server-side via the PHP helper). Just confirm the redirect target is Portify's `/auth/handoff?token=…&next=…` (§5).

---

## 1. What the feature is

A user logged into **Studendly** clicks **"Open Portify"** and lands in Portify **already authenticated**, without re-logging in. The user's account is added to Portify's multi-account switcher and made active.

```
Studendly (source)                Auth-service                 Portify (destination)
──────────────────                ────────────                 ─────────────────────
Sharing::mintHandoffToken()  ──►  POST /handoff-tokens  ──►  returns redirect_url+token
window.location = redirect_url ───────────────────────────►  GET /auth/handoff?token=…
                                                                  │ (server) consumeHandoffToken
                                                                  ▼  POST /api/v1/inbound/handoff/exchange
                                                              302 → /auth/handoff/landing?account_uuid&session_token&next&toast
                                                                  │ (browser) <HandoffLanding/> → multiAccountAutoAdd
                                                                  ▼  postMessage ADD_ACCOUNT_WITH_TOKEN → auth-service iframe
                                                              iframe writes session cookie, acks OK
                                                                  ▼
                                                              router.replace(next + ?_toast=…) → toast "Now viewing as <name>"
```

The **server-side token exchange already worked** (the dev confirmed user identity + session token resolve). Everything that was broken is in the **browser-side** leg: `<HandoffLanding>` → `multiAccountAutoAdd` → the auth-service iframe.

---

## 2. What was broken, and what the package fix changed

Four defects, each independently fatal, plus one timing race. All are now fixed **inside the package** — listed here so you understand *why your integration may need adjustment* and what to expect.

### Bug 1 — Duplicate React Context across bundles
`tsup` builds 5 entry points (`index`, `components`, `hooks`, `sharing`, `sharing/server`) with `splitting: false`, which **physically duplicated** `AccountSwitcherProvider` — including its `createContext()` call — into every bundle. So `AccountSwitcherProvider` imported from the package root and `HandoffLanding` imported from `/sharing` referenced **two different Context objects**; the consumer always read `null`.
**Fix:** the Context is now anchored on `globalThis` behind `Symbol.for('@benbraide/auth-service-nextjs/AccountSwitcherContext')`, so all bundles share one object at runtime. *(No consumer action — but it means you can freely import the Provider and `HandoffLanding` from different subpaths.)*

### Bug 2 — Provider never exposed `client` / `sendMessage`
`HandoffLanding` consumes `switcher.client` and `switcher.sendMessage`, but the provider's context value exposed neither.
**Fix:** both are now part of the context value, `AccountSwitcherContextValue`, and `useAccountSwitcher()`'s return. `client` is `null` until the provider's mount effect initializes it (this is expected; `HandoffLanding` now waits for it — see Bug 5).

### Bug 3 — Message-type casing mismatch
The package sent `type: 'add-account-with-token'` (kebab). The auth-service iframe's registry uses `'ADD_ACCOUNT_WITH_TOKEN'` (SCREAMING_SNAKE) and its `isValidMessage()` **whitelists incoming types by value**, so the kebab message was silently dropped. (Every *other* message type was already SCREAMING_SNAKE on both sides — the handoff trio was the lone anomaly.)
**Fix:** the `ADD_ACCOUNT_WITH_TOKEN` / `_OK` / `_FAILED` constant values are now SCREAMING_SNAKE, matching the deployed iframe.

### Bug 4 — Envelope missing `requestId`
The iframe bridge's `isValidMessage()` rejects any message without a string `requestId` (and a numeric `timestamp`). The package's send path left `requestId` `undefined`. *(Note: the iframe does **not** actually require a `version` field — that part of the original diagnosis was slightly off; the real blocker was `requestId`.)*
**Fix:** `PostMessageClient.sendMessage` now always attaches a generated `requestId` (plus `timestamp` + `version`).

### Bug 5 (bonus) — Mount-time / handshake race
`HandoffLanding` previously fired **once on mount** and bailed immediately if the client wasn't present — but the provider creates the client in an effect that runs *after* children mount, and the iframe handshake is asynchronous.
**Fix:** a new `PostMessageClient.isReady()` (iframe registered **and** handshake complete) is now polled by `HandoffLanding` within a bounded window (`providerReadyTimeoutMs`, default **8000ms**) before sending. If it never becomes ready, it redirects to `?error=handoff_provider_missing` instead of hanging.

---

## 3. New / changed public API in v1.6.0 (additive, non-breaking)

| Symbol | Change |
|---|---|
| `AccountSwitcherContextValue` | Now includes `client: PostMessageClient \| null` and `sendMessage: (type, payload?) => void`. |
| `useAccountSwitcher()` | Return value now also includes `client` and `sendMessage`. |
| `PostMessageClient.send(type, payload?)` | **New.** Fire-and-forget post with auto-attached `requestId`/`timestamp`/`version`. |
| `PostMessageClient.isReady()` | **New.** `true` when an iframe is registered AND the handshake completed. |
| `HandoffLanding` | **New prop** `providerReadyTimeoutMs?: number` (default `8000`). |
| `MESSAGE_TYPES.ADD_ACCOUNT_WITH_TOKEN[_OK\|_FAILED]` | Values changed kebab → SCREAMING_SNAKE. Only matters if you hardcoded the string literal anywhere (you shouldn't — reference the constant). |

Nothing was removed or renamed. Existing multi-account-switcher usage is unaffected.

---

## 4. Destination (Portify) integration — required wiring

> You likely already have the provider + switcher mounted (multi-account switching works today). The **new requirement** is point §4.4: the landing route must be inside that tree.

### 4.1 Upgrade
```bash
npm install @benbraide/auth-service-nextjs@^1.6.0
# or pnpm/yarn equivalent; then reinstall lockfile
```

### 4.2 Route handler — `src/app/auth/handoff/route.ts`
```ts
import { createHandoffRouteHandler } from '@benbraide/auth-service-nextjs/sharing';

export const dynamic = 'force-dynamic';

export const GET = createHandoffRouteHandler({
  backendUrl:    process.env.NEXT_PUBLIC_BACKEND_URL!,  // Portify's own PHP backend
  serviceApiKey: process.env.NEXT_SERVICE_API_KEY!,     // Portify's service-API key
  internalToken: process.env.NEXT_INTERNAL_TOKEN!,      // shared secret: this Next server ↔ its PHP backend
  // loginPath?:   '/login'                  (default)
  // landingPath?: '/auth/handoff/landing'   (default)
});
```
Required server env vars: `NEXT_PUBLIC_BACKEND_URL`, `NEXT_SERVICE_API_KEY`, `NEXT_INTERNAL_TOKEN`. **If any is missing/wrong, the server-side exchange fails → `?error=handoff_network` (or `handoff_unknown`)** — see §8.

### 4.3 Landing page — `src/app/auth/handoff/landing/page.tsx`
```tsx
'use client';
import { HandoffLanding } from '@benbraide/auth-service-nextjs/sharing';

export default function Page() {
  return <HandoffLanding />;
  // Optional: <HandoffLanding providerReadyTimeoutMs={10000} loginPath="/login" />
}
```

### 4.4 ⚠️ Critical — provider + iframe must be present on the landing route
`HandoffLanding` posts the handoff message through the provider's live `PostMessageClient`, which only works once an **`<AccountSwitcher>` iframe** has registered and completed its handshake. So the landing route must render **inside the same layout that mounts both**:

```tsx
// e.g. src/app/auth/handoff/landing/layout.tsx (or a shared app layout)
'use client';
import { AccountSwitcherProvider, AccountSwitcher } from '@benbraide/auth-service-nextjs';

export default function HandoffLayout({ children }: { children: React.ReactNode }) {
  return (
    <AccountSwitcherProvider
      backendUrl={process.env.NEXT_PUBLIC_BACKEND_URL!}
      authServiceUrl={process.env.NEXT_PUBLIC_AUTH_SERVICE_URL!}
      serviceApiKey={process.env.NEXT_PUBLIC_SERVICE_API_KEY!}
    >
      {children}
      {/* Mount the iframe so the client has a handshaked target to post to.
          It can be visually hidden, but it MUST be in the DOM and allowed to load. */}
      <div style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }} aria-hidden>
        <AccountSwitcher />
      </div>
    </AccountSwitcherProvider>
  );
}
```

Notes:
- `<AccountSwitcher>` fetches `GET /api/account-switcher/token` and expects `{ embed_url }`. That endpoint must already exist (it does if your switcher works elsewhere).
- If your app shell already wraps every route with the provider **and** renders a switcher, you may not need a dedicated layout — just confirm the switcher actually mounts on `/auth/handoff/landing` (headers are sometimes hidden on auth routes!).
- Do **not** hide the iframe with `display:none` in a way that prevents `load` (the off-screen `width/height:0` wrapper above is safe).

### 4.5 Arrival toast (optional but recommended) — root layout
```tsx
import { HandoffArrivalToast } from '@benbraide/auth-service-nextjs/components';
// …
<HandoffArrivalToast autoDismissMs={5000} />
```

---

## 5. Source (Studendly) checklist

The handoff is **minted server-side** (PHP helper `Sharing::mintHandoffToken()` → `POST /handoff-tokens`). The Next package is not in the send path, so **no package code change is required on Studendly for the redirect to work**. Verify only:

- [ ] The "Open Portify" button redirects the browser to **Portify's** `/auth/handoff?token=<token>&next=<path>` (the `redirect_url` returned by the mint call already encodes the target domain).
- [ ] `next` (if used) is a Portify-relative path.
- [ ] If Studendly *also* renders Portify's `HandoffLanding`/switcher anywhere, bump it to `1.6.0` too for consistency.

---

## 6. End-to-end verification (do this before declaring done)

Manual browser pass (preferred — exercise the real button, don't hand-craft URLs):

1. Log into Studendly. Click **"Open Portify."**
2. **Expect:** brief "Setting up your account…" splash on Portify, then redirect to the destination page with a "Now viewing as <name>" toast — **no login screen.**
3. Open DevTools **before** clicking and watch:
   - **Network:** `GET /auth/handoff?token=…` → 302 → `GET /auth/handoff/landing?…`.
   - **Console:** with `debug` on the provider you'll see `[AccountSwitcher] Sending message: {type: 'ADD_ACCOUNT_WITH_TOKEN', …, requestId: '…'}` followed by an `ADD_ACCOUNT_WITH_TOKEN_OK` receive.
4. **Failure triage** — read the `?error=handoff_<reason>` on the resulting `/login` URL and map it via §7.

Confidence checks an agent can assert:
- The landing URL carries `account_uuid` and `session_token` (proves the server exchange succeeded).
- The outgoing postMessage `type` is `ADD_ACCOUNT_WITH_TOKEN` (not kebab) and has a `requestId`.
- After success, the new account appears in Portify's account switcher and is active.

---

## 7. Error-reason reference (`/login?error=handoff_<reason>`)

| Reason | Where it comes from | Likely fix |
|---|---|---|
| `expired` | Auth-service 410 — token TTL elapsed (~60s) | User was too slow / clock skew; re-issue. |
| `consumed` | Auth-service 409 — token already redeemed | Single-use token reused (double navigation). |
| `wrong_target` | Auth-service 403 — token target ≠ this destination | Mint with the correct target service. |
| `network` | **Server-side** `consumeHandoffToken` fetch threw / 5s timeout | Check §4.2 env vars + that Portify's Next server can reach its PHP backend. **Not** one of the 4 browser bugs. |
| `unknown` | 5xx or malformed exchange response | Inspect the PHP backend `/api/v1/inbound/handoff/exchange` logs. |
| `missing_params` | `account_uuid`/`session_token` missing on landing URL | Route handler didn't redirect correctly; re-check §4.2. |
| `provider_missing` | Client + iframe handshake not ready within `providerReadyTimeoutMs` | Mount the provider **and** an `<AccountSwitcher>` on the landing route (§4.4); or raise the timeout. |
| `timeout` | iframe was ready but didn't ack `ADD_ACCOUNT_WITH_TOKEN` within 5s | Iframe-side: check `/internal/account-switcher/add-account-with-token` and origin allow-list. |
| `mismatch` | OK ack carried a different `accountUuid` | Token issued for a different user than the landing URL claims. |

---

## 8. Open item: the originally-reported `handoff_network`

The dev reported the symptom as `handoff_network`, but **`multiAccountAutoAdd` never emits `network`** — that reason is produced only by the **server-side** `consumeHandoffToken` when its fetch to Portify's PHP backend fails or times out. The four browser bugs would instead surface as `provider_missing` / `timeout`, or a render crash.

So two independent things were likely in play:
1. The four browser bugs (now fixed in the package).
2. A **server-side** reachability/config issue producing `handoff_network`.

After upgrading to 1.6.0, if `handoff_network` persists, it is **not** a package bug — investigate the route handler's call to `POST {NEXT_PUBLIC_BACKEND_URL}/api/v1/inbound/handoff/exchange`:
- Are `NEXT_PUBLIC_BACKEND_URL`, `NEXT_SERVICE_API_KEY`, `NEXT_INTERNAL_TOKEN` set and correct on the **server** runtime?
- Can Portify's Next server actually reach its PHP backend (network/DNS/TLS, container networking)?
- Does the PHP backend have the helper-mounted `inbound/handoff/exchange` route, and does it respond < 5s?

---

## 9. Rollback

The change is additive. To roll back, pin the dependency to `1.5.0` again — but note the handoff was non-functional at `1.5.0`, so rollback only makes sense if 1.6.0 introduces an unrelated regression in the general account switcher (none expected; 40/40 unit tests pass).

---

## Appendix — what changed in the package

Commit `22ee4b7` on `auth-service-nextjs@main` (9 files):

| File | Change |
|---|---|
| `src/components/AccountSwitcherProvider.tsx` | `globalThis`/`Symbol.for` singleton context (Bug 1); expose `client` (via state) + `sendMessage` (Bug 2). |
| `src/lib/types.ts` | `AccountSwitcherContextValue` gains `client` + `sendMessage`. |
| `src/hooks/useAccountSwitcher.ts` | Returns `client` + `sendMessage`. |
| `src/lib/client.ts` | `sendMessage` always sets `requestId` (Bug 4); new public `send()` + `isReady()`. |
| `src/lib/message-protocol.ts` | `ADD_ACCOUNT_WITH_TOKEN` trio → SCREAMING_SNAKE (Bug 3). |
| `src/sharing/HandoffLanding.tsx` | Polls `client.isReady()` within `providerReadyTimeoutMs` (Bug 5); clean typed reads. |
| `tests/unit/lib/message-protocol.test.ts` | Asserts SCREAMING_SNAKE (was encoding the bug). |
| `docs/sharing.md` | Landing-page requirements + error-table accuracy. |
| `package.json` | `1.5.0 → 1.6.0`. |

Verification run on the fix: `tsc --noEmit` clean · `tsup` build clean · **40/40 vitest** · `Symbol.for` singleton confirmed present in all four context bundles in `dist/`.

**Do not modify the auth-service iframe** (`resources/js/widgets/message-protocol.js`, `post-message-bridge.js`, `iframe-account-switcher.js`) — it is the correct, deployed source of truth that this fix aligns the package to.
