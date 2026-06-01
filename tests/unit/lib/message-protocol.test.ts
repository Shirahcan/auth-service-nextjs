import { describe, expect, it } from 'vitest';
import {
  MESSAGE_TYPES,
  type AddAccountWithTokenPayload,
  type AddAccountWithTokenOkPayload,
  type AddAccountWithTokenFailedPayload,
} from '../../../src/lib/message-protocol';

describe('MESSAGE_TYPES — ADD_ACCOUNT_WITH_TOKEN trio', () => {
  // The auth-service iframe (resources/js/widgets/message-protocol.js) whitelists
  // incoming message `type`s against its own SCREAMING_SNAKE registry via
  // isValidMessage(), so these values MUST match it exactly or the iframe
  // silently drops the handoff message.
  it('exports the request type matching the auth-service iframe registry', () => {
    expect(MESSAGE_TYPES.ADD_ACCOUNT_WITH_TOKEN).toBe('ADD_ACCOUNT_WITH_TOKEN');
  });

  it('exports the ok response type', () => {
    expect(MESSAGE_TYPES.ADD_ACCOUNT_WITH_TOKEN_OK).toBe('ADD_ACCOUNT_WITH_TOKEN_OK');
  });

  it('exports the failed response type', () => {
    expect(MESSAGE_TYPES.ADD_ACCOUNT_WITH_TOKEN_FAILED).toBe('ADD_ACCOUNT_WITH_TOKEN_FAILED');
  });

  it('does not collide with any existing slug', () => {
    const values = Object.values(MESSAGE_TYPES);
    const unique = new Set(values);
    expect(unique.size).toBe(values.length);
  });

  it('AddAccountWithTokenPayload is structurally usable', () => {
    const payload: AddAccountWithTokenPayload = {
      accountUuid: 'u-1',
      sessionToken: 'sess_abc',
    };
    expect(payload.accountUuid).toBe('u-1');
    expect(payload.sessionToken).toBe('sess_abc');
  });

  it('AddAccountWithTokenOkPayload is structurally usable', () => {
    const ok: AddAccountWithTokenOkPayload = { accountUuid: 'u-1' };
    expect(ok.accountUuid).toBe('u-1');
  });

  it('AddAccountWithTokenFailedPayload supports reason codes', () => {
    const failed: AddAccountWithTokenFailedPayload = {
      reason: 'http_401',
      message: 'invalid token',
    };
    expect(failed.reason).toBe('http_401');
  });

  it('preserves backward compatibility — existing keys still present', () => {
    expect(MESSAGE_TYPES.READY).toBe('READY');
    expect(MESSAGE_TYPES.HANDSHAKE).toBe('HANDSHAKE');
    expect(MESSAGE_TYPES.SESSION_CHANGED).toBe('SESSION_CHANGED');
    expect(MESSAGE_TYPES.SWITCH_ACCOUNT).toBe('SWITCH_ACCOUNT');
  });
});
