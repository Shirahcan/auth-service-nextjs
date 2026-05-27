// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  multiAccountAutoAdd,
  MultiAccountAutoAddError,
} from '../../../src/sharing/multiAccountAutoAdd';
import { MESSAGE_TYPES } from '../../../src/lib/message-protocol';

interface FakeClient {
  on: ReturnType<typeof vi.fn>;
  off: ReturnType<typeof vi.fn>;
  _send: ReturnType<typeof vi.fn>;
  _handlers: Map<string, Function[]>;
  _emit: (type: string, payload: unknown) => void;
}

function makeClient(): FakeClient {
  const handlers = new Map<string, Function[]>();
  return {
    _handlers: handlers,
    on: vi.fn((type: string, fn: Function) => {
      if (!handlers.has(type)) handlers.set(type, []);
      handlers.get(type)!.push(fn);
    }),
    off: vi.fn((type: string, fn: Function) => {
      const arr = handlers.get(type);
      if (arr) handlers.set(type, arr.filter(h => h !== fn));
    }),
    _send: vi.fn(),
    _emit: (type, payload) => {
      (handlers.get(type) ?? []).forEach(h => h({ payload }));
    },
  };
}

describe('multiAccountAutoAdd', () => {
  let switchAccount: ReturnType<typeof vi.fn>;
  let addAccount: ReturnType<typeof vi.fn>;
  let client: FakeClient;

  beforeEach(() => {
    switchAccount = vi.fn().mockResolvedValue(undefined);
    addAccount = vi.fn().mockResolvedValue(undefined);
    client = makeClient();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('sends ADD_ACCOUNT_WITH_TOKEN and switches on OK ack', async () => {
    const promise = multiAccountAutoAdd({
      accountUuid: 'u-1',
      sessionToken: 'sess_abc',
      switcher: { addAccount, switchAccount },
      client: client as any,
      sendMessage: client._send,
    });

    expect(client._send).toHaveBeenCalledWith(MESSAGE_TYPES.ADD_ACCOUNT_WITH_TOKEN, {
      accountUuid: 'u-1',
      sessionToken: 'sess_abc',
    });
    expect(client.on).toHaveBeenCalledWith(
      MESSAGE_TYPES.ADD_ACCOUNT_WITH_TOKEN_OK,
      expect.any(Function),
    );
    expect(client.on).toHaveBeenCalledWith(
      MESSAGE_TYPES.ADD_ACCOUNT_WITH_TOKEN_FAILED,
      expect.any(Function),
    );

    client._emit(MESSAGE_TYPES.ADD_ACCOUNT_WITH_TOKEN_OK, { accountUuid: 'u-1' });
    await promise;

    expect(switchAccount).toHaveBeenCalledWith('u-1');
    expect(client.off).toHaveBeenCalledTimes(2);
  });

  it('throws MultiAccountAutoAddError on FAILED ack', async () => {
    const promise = multiAccountAutoAdd({
      accountUuid: 'u-1',
      sessionToken: 'sess',
      switcher: { addAccount, switchAccount },
      client: client as any,
      sendMessage: client._send,
    });

    client._emit(MESSAGE_TYPES.ADD_ACCOUNT_WITH_TOKEN_FAILED, {
      reason: 'http_401', message: 'invalid',
    });

    await expect(promise).rejects.toBeInstanceOf(MultiAccountAutoAddError);
    expect(switchAccount).not.toHaveBeenCalled();
  });

  it('throws on timeout (default 5s)', async () => {
    const promise = multiAccountAutoAdd({
      accountUuid: 'u-1',
      sessionToken: 'sess',
      switcher: { addAccount, switchAccount },
      client: client as any,
      sendMessage: client._send,
    });

    const rejected = expect(promise).rejects.toMatchObject({ reason: 'timeout' });
    vi.advanceTimersByTime(5_000);
    await rejected;

    expect(switchAccount).not.toHaveBeenCalled();
    expect(client.off).toHaveBeenCalledTimes(2);
  });

  it('honors custom timeoutMs', async () => {
    const promise = multiAccountAutoAdd({
      accountUuid: 'u-1',
      sessionToken: 'sess',
      switcher: { addAccount, switchAccount },
      client: client as any,
      sendMessage: client._send,
      timeoutMs: 100,
    });
    const rejected = expect(promise).rejects.toMatchObject({ reason: 'timeout' });
    vi.advanceTimersByTime(100);
    await rejected;
  });

  it('rejects mismatched accountUuid in OK ack', async () => {
    const promise = multiAccountAutoAdd({
      accountUuid: 'u-1',
      sessionToken: 'sess',
      switcher: { addAccount, switchAccount },
      client: client as any,
      sendMessage: client._send,
    });
    client._emit(MESSAGE_TYPES.ADD_ACCOUNT_WITH_TOKEN_OK, { accountUuid: 'u-OTHER' });
    await expect(promise).rejects.toMatchObject({ reason: 'mismatch' });
    expect(switchAccount).not.toHaveBeenCalled();
  });
});
