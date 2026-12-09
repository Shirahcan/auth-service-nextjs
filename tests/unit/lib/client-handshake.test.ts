// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PostMessageClient } from '../../../src/lib/client';
import { MESSAGE_TYPES } from '../../../src/lib/message-protocol';

const ORIGIN = 'https://auth.example.test';

function frame(): { iframe: HTMLIFrameElement; posted: any[] } {
  const posted: any[] = [];
  const contentWindow = { postMessage: (m: any) => posted.push(m) };
  const iframe = { contentWindow } as unknown as HTMLIFrameElement;

  return { iframe, posted };
}

function deliver(source: unknown, data: unknown, origin = ORIGIN): void {
  window.dispatchEvent(new MessageEvent('message', { data, origin, source: source as MessageEventSource }));
}

describe('PostMessageClient answers only its own iframe (2026-11-23)', () => {
  let client: PostMessageClient | null = null;

  afterEach(() => {
    client?.destroy();
    client = null;
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('ignores a READY from another frame, and never warns that its iframe is not ready', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    client = new PostMessageClient({ authServiceUrl: ORIGIN, debug: true } as any);

    // A host's own hidden switcher frame says READY; this client has no iframe yet.
    deliver({}, { type: MESSAGE_TYPES.READY });

    expect(warn).not.toHaveBeenCalled();
  });

  it('answers its own READY with a handshake once the iframe is registered', () => {
    client = new PostMessageClient({ authServiceUrl: ORIGIN, serviceApiKey: 'k' } as any);
    const { iframe, posted } = frame();
    client.setIframe(iframe, ORIGIN);

    deliver({}, { type: MESSAGE_TYPES.READY }); // someone else's frame
    expect(posted).toHaveLength(0);

    deliver(iframe.contentWindow, { type: MESSAGE_TYPES.READY });
    expect(posted.map((m) => m.type)).toEqual([MESSAGE_TYPES.HANDSHAKE]);
  });

  it('whenConnected resolves on the handshake ack, and after the timeout at the latest', async () => {
    vi.useFakeTimers();
    client = new PostMessageClient({ authServiceUrl: ORIGIN } as any);
    const { iframe } = frame();
    client.setIframe(iframe, ORIGIN);

    let acked = false;
    const waiting = client.whenConnected(5000).then(() => { acked = true; });
    deliver(iframe.contentWindow, { type: MESSAGE_TYPES.HANDSHAKE_ACK });
    await waiting;
    expect(acked).toBe(true);
    expect(client.isReady()).toBe(true);

    const quiet = new PostMessageClient({ authServiceUrl: ORIGIN } as any);
    quiet.setIframe(frame().iframe, ORIGIN);
    let gaveUp = false;
    const late = quiet.whenConnected(1000).then(() => { gaveUp = true; });
    await vi.advanceTimersByTimeAsync(999);
    expect(gaveUp).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await late;
    expect(gaveUp).toBe(true);
    quiet.destroy();
  });

  it('a request sent before the handshake is sent again when it completes, and answered (1.6.5)', async () => {
    client = new PostMessageClient({ authServiceUrl: ORIGIN } as any);
    const { iframe, posted } = frame();
    client.setIframe(iframe, ORIGIN);

    // The provider gives up waiting after 1s on a slow frame and asks anyway; the bridge drops it.
    const session = client.getSession();
    expect(posted.map((m) => m.type)).toEqual([MESSAGE_TYPES.ACTION_REQUEST]);
    const requestId = posted[0].requestId;

    deliver(iframe.contentWindow, { type: MESSAGE_TYPES.HANDSHAKE_ACK });
    expect(posted.map((m) => m.type)).toEqual([MESSAGE_TYPES.ACTION_REQUEST, MESSAGE_TYPES.ACTION_REQUEST]);
    expect(posted[1].requestId).toBe(requestId);

    deliver(iframe.contentWindow, { type: MESSAGE_TYPES.ACCOUNTS_DATA, requestId, payload: { accounts: [] } });
    await expect(session).resolves.toEqual({ accounts: [] });

    // Once connected, nothing is sent twice.
    void client.getSession().catch(() => {});
    deliver(iframe.contentWindow, { type: MESSAGE_TYPES.HANDSHAKE_ACK });
    expect(posted.filter((m) => m.type === MESSAGE_TYPES.ACTION_REQUEST)).toHaveLength(3);
  });

  it('a frame that reloads mid-request (a new READY) gets a new handshake, then the request again (1.6.6)', async () => {
    client = new PostMessageClient({ authServiceUrl: ORIGIN } as any);
    const { iframe, posted } = frame();
    client.setIframe(iframe, ORIGIN);
    deliver(iframe.contentWindow, { type: MESSAGE_TYPES.HANDSHAKE_ACK });
    expect(client.isReady()).toBe(true);

    const session = client.getSession();
    const requestId = posted[0].requestId;

    // The tab switched person: the frame reloads and says READY; its new page never saw the request.
    deliver(iframe.contentWindow, { type: MESSAGE_TYPES.READY });
    expect(client.isReady()).toBe(false);
    expect(posted.map((m) => m.type)).toEqual([MESSAGE_TYPES.ACTION_REQUEST, MESSAGE_TYPES.HANDSHAKE]);

    deliver(iframe.contentWindow, { type: MESSAGE_TYPES.HANDSHAKE_ACK });
    expect(posted.map((m) => m.type)).toEqual([MESSAGE_TYPES.ACTION_REQUEST, MESSAGE_TYPES.HANDSHAKE, MESSAGE_TYPES.ACTION_REQUEST]);
    expect(posted[2].requestId).toBe(requestId);

    deliver(iframe.contentWindow, { type: MESSAGE_TYPES.ACCOUNTS_DATA, requestId, payload: { accounts: [1] } });
    await expect(session).resolves.toEqual({ accounts: [1] });
  });

  it('a registered frame that leaves the page is forgotten and its waiting request fails at once (1.6.7)', async () => {
    client = new PostMessageClient({ authServiceUrl: ORIGIN } as any);
    const { iframe } = frame();
    const other = frame().iframe;
    client.setIframe(iframe, ORIGIN);
    const session = client.getSession();

    client.clearIframe(other); // not the registered one: nothing happens
    client.clearIframe(iframe);

    await expect(session).rejects.toThrow('The account switcher frame was removed');
    expect(client.isReady()).toBe(false);
  });
});
