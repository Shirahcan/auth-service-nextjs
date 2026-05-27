'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAccountSwitcher } from '../hooks/useAccountSwitcher';
import { multiAccountAutoAdd, MultiAccountAutoAddError } from './multiAccountAutoAdd';
import { MESSAGE_TYPES } from '../lib/message-protocol';

export interface HandoffLandingProps {
  /** Override the splash text. */
  splash?: string;
  /** Where to send the user if the URL is missing required params. Default `/login`. */
  loginPath?: string;
}

/**
 * The page consumers drop at `app/auth/handoff/landing/page.tsx`:
 *
 * ```tsx
 * 'use client';
 * import { HandoffLanding } from '@benbraide/auth-service-nextjs/sharing';
 * export default function Page() { return <HandoffLanding />; }
 * ```
 *
 * Reads `account_uuid`, `session_token`, `next`, `toast` from the URL (set by
 * the F2 route handler), runs `multiAccountAutoAdd`, then redirects to
 * `${next}?_toast=${toast}` so the arriving page's `HandoffArrivalToast` can
 * show the banner.
 */
export function HandoffLanding({
  splash = 'Setting up your account…',
  loginPath = '/login',
}: HandoffLandingProps) {
  const router = useRouter();
  const params = useSearchParams();
  const switcher = useAccountSwitcher();
  const fired = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;

    const accountUuid = params?.get('account_uuid');
    const sessionToken = params?.get('session_token');
    const next = params?.get('next') ?? '/';
    const toast = params?.get('toast') ?? '';

    if (!accountUuid || !sessionToken) {
      router.replace(`${loginPath}?error=handoff_missing_params`);
      return;
    }

    const client = (switcher as unknown as { client?: any }).client;
    const sendMessage = (switcher as unknown as { sendMessage?: (t: string, p: unknown) => void }).sendMessage;
    if (!client || !sendMessage) {
      router.replace(`${loginPath}?error=handoff_provider_missing`);
      return;
    }

    (async () => {
      try {
        await multiAccountAutoAdd({
          accountUuid,
          sessionToken,
          switcher: {
            addAccount: switcher.addAccount,
            switchAccount: switcher.switchAccount,
          },
          client,
          sendMessage: (type, payload) => sendMessage(type, payload),
        });
        const dest = toast
          ? `${next}${next.includes('?') ? '&' : '?'}_toast=${encodeURIComponent(toast)}`
          : next;
        router.replace(dest);
      } catch (err) {
        const reason = err instanceof MultiAccountAutoAddError ? err.reason : 'unknown';
        setError(reason);
        router.replace(`${loginPath}?error=handoff_${reason}`);
      }
    })();
    void MESSAGE_TYPES;
  }, [params, router, switcher, loginPath]);

  return (
    <div
      style={{
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'system-ui, sans-serif',
        color: '#444',
      }}
      role="status"
      aria-live="polite"
    >
      {error ? `Sign-in failed (${error})…` : splash}
    </div>
  );
}
