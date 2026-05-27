import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { consumeHandoffToken } from '../../../src/sharing/consumeHandoffToken';

const FAKE_BACKEND = 'https://destination.example';
const FAKE_API_KEY = 'svc_destination_key';
const FAKE_INTERNAL = 'internal_token_xyz';

describe('consumeHandoffToken', () => {
  let fetchSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchSpy = vi.fn();
    globalThis.fetch = fetchSpy as unknown as typeof fetch;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns ok with user + sessionToken on 200', async () => {
    fetchSpy.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          user: { uuid: 'u-1', name: 'Jane', email: 'jane@example.com' },
          session_token: 'sess_abc',
          share_id: 'share_1',
          next_path: '/cases/42',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const result = await consumeHandoffToken({
      token: 't_123',
      backendUrl: FAKE_BACKEND,
      serviceApiKey: FAKE_API_KEY,
      internalToken: FAKE_INTERNAL,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.user.uuid).toBe('u-1');
      expect(result.sessionToken).toBe('sess_abc');
      expect(result.shareId).toBe('share_1');
      expect(result.nextPath).toBe('/cases/42');
    }

    expect(fetchSpy).toHaveBeenCalledOnce();
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe(`${FAKE_BACKEND}/api/v1/inbound/handoff/exchange`);
    expect((init as RequestInit).method).toBe('POST');
    expect(JSON.parse((init as RequestInit).body as string)).toEqual({ token: 't_123' });
    const headers = (init as RequestInit).headers as Record<string, string>;
    expect(headers['X-API-KEY']).toBe(FAKE_API_KEY);
    expect(headers['X-Internal-Token']).toBe(FAKE_INTERNAL);
  });

  it('maps 410 to expired', async () => {
    fetchSpy.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'expired' }), { status: 410 }),
    );
    const r = await consumeHandoffToken({
      token: 't', backendUrl: FAKE_BACKEND, serviceApiKey: FAKE_API_KEY, internalToken: FAKE_INTERNAL,
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toBe('expired');
  });

  it('maps 409 to consumed', async () => {
    fetchSpy.mockResolvedValueOnce(new Response('{}', { status: 409 }));
    const r = await consumeHandoffToken({
      token: 't', backendUrl: FAKE_BACKEND, serviceApiKey: FAKE_API_KEY, internalToken: FAKE_INTERNAL,
    });
    if (!r.ok) expect(r.reason).toBe('consumed');
  });

  it('maps 403 to wrong_target', async () => {
    fetchSpy.mockResolvedValueOnce(new Response('{}', { status: 403 }));
    const r = await consumeHandoffToken({
      token: 't', backendUrl: FAKE_BACKEND, serviceApiKey: FAKE_API_KEY, internalToken: FAKE_INTERNAL,
    });
    if (!r.ok) expect(r.reason).toBe('wrong_target');
  });

  it('maps network error to network', async () => {
    fetchSpy.mockRejectedValueOnce(new TypeError('fetch failed'));
    const r = await consumeHandoffToken({
      token: 't', backendUrl: FAKE_BACKEND, serviceApiKey: FAKE_API_KEY, internalToken: FAKE_INTERNAL,
    });
    if (!r.ok) expect(r.reason).toBe('network');
  });

  it('maps 500/unknown shape to unknown', async () => {
    fetchSpy.mockResolvedValueOnce(new Response('boom', { status: 500 }));
    const r = await consumeHandoffToken({
      token: 't', backendUrl: FAKE_BACKEND, serviceApiKey: FAKE_API_KEY, internalToken: FAKE_INTERNAL,
    });
    if (!r.ok) expect(r.reason).toBe('unknown');
  });

  it('aborts after timeoutMs', async () => {
    fetchSpy.mockImplementationOnce(
      (_url: string, init: RequestInit) =>
        new Promise((_resolve, reject) => {
          init.signal?.addEventListener('abort', () =>
            reject(new DOMException('aborted', 'AbortError')),
          );
        }),
    );
    const r = await consumeHandoffToken({
      token: 't', backendUrl: FAKE_BACKEND, serviceApiKey: FAKE_API_KEY, internalToken: FAKE_INTERNAL,
      timeoutMs: 10,
    });
    if (!r.ok) expect(r.reason).toBe('network');
  });
});
