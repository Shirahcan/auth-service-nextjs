import { beforeEach, describe, expect, it, vi } from 'vitest';

const consumeMock = vi.fn();
vi.mock('../../../src/sharing/consumeHandoffToken', () => ({
  consumeHandoffToken: (...args: unknown[]) => consumeMock(...args),
}));

import { createHandoffRouteHandler } from '../../../src/sharing/createHandoffRouteHandler';

const OPTS = {
  backendUrl: 'https://destination.example',
  serviceApiKey: 'svc_key',
  internalToken: 'internal_xyz',
};

function reqWith(query: string): Request {
  return new Request(`https://destination.example/auth/handoff${query}`);
}

describe('createHandoffRouteHandler', () => {
  beforeEach(() => consumeMock.mockReset());

  it('redirects to /login when token missing', async () => {
    const GET = createHandoffRouteHandler(OPTS);
    const res = await GET(reqWith(''));
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe('https://destination.example/login');
    expect(consumeMock).not.toHaveBeenCalled();
  });

  it('honors custom loginPath when token missing', async () => {
    const GET = createHandoffRouteHandler({ ...OPTS, loginPath: '/signin' });
    const res = await GET(reqWith(''));
    expect(res.headers.get('location')).toBe('https://destination.example/signin');
  });

  it('redirects to login with error reason on failure', async () => {
    consumeMock.mockResolvedValueOnce({ ok: false, reason: 'expired' });
    const GET = createHandoffRouteHandler(OPTS);
    const res = await GET(reqWith('?token=t_1'));
    expect(res.status).toBe(302);
    const loc = new URL(res.headers.get('location')!);
    expect(loc.pathname).toBe('/login');
    expect(loc.searchParams.get('error')).toBe('handoff_expired');
  });

  it('redirects to landing with all params on success', async () => {
    consumeMock.mockResolvedValueOnce({
      ok: true,
      user: { uuid: 'u-1', name: 'Jane Doe', email: 'jane@example.com' },
      sessionToken: 'sess_abc',
      shareId: 'share_1',
      nextPath: '/cases/42',
    });
    const GET = createHandoffRouteHandler(OPTS);
    const res = await GET(reqWith('?token=t_1&next=/dashboard'));
    expect(res.status).toBe(302);
    const loc = new URL(res.headers.get('location')!);
    expect(loc.pathname).toBe('/auth/handoff/landing');
    expect(loc.searchParams.get('account_uuid')).toBe('u-1');
    expect(loc.searchParams.get('session_token')).toBe('sess_abc');
    // route param wins over exchange response nextPath for redirect target
    expect(loc.searchParams.get('next')).toBe('/dashboard');
    expect(loc.searchParams.get('toast')).toBe('Now viewing as Jane Doe');
  });

  it('falls back to exchange nextPath when ?next missing', async () => {
    consumeMock.mockResolvedValueOnce({
      ok: true,
      user: { uuid: 'u-1', name: 'Jane', email: 'jane@example.com' },
      sessionToken: 'sess', shareId: 's', nextPath: '/cases/99',
    });
    const GET = createHandoffRouteHandler(OPTS);
    const res = await GET(reqWith('?token=t_1'));
    const loc = new URL(res.headers.get('location')!);
    expect(loc.searchParams.get('next')).toBe('/cases/99');
  });

  it('passes token + creds to consumeHandoffToken', async () => {
    consumeMock.mockResolvedValueOnce({
      ok: true,
      user: { uuid: 'u', name: 'n', email: 'e' },
      sessionToken: 's', shareId: 'sh', nextPath: '/',
    });
    const GET = createHandoffRouteHandler(OPTS);
    await GET(reqWith('?token=abc&next=/x'));
    expect(consumeMock).toHaveBeenCalledWith({
      token: 'abc',
      backendUrl: OPTS.backendUrl,
      serviceApiKey: OPTS.serviceApiKey,
      internalToken: OPTS.internalToken,
    });
  });
});
