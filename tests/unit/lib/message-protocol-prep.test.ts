import { describe, expect, it } from 'vitest';
import {
  MESSAGE_TYPES,
  type PrepSignedPayload,
  type PrepSignFailedPayload,
} from '../../../src/lib/message-protocol';

describe('Prep message protocol additions', () => {
  it('PREP_SIGNED uses the wire slug', () => {
    expect(MESSAGE_TYPES.PREP_SIGNED).toBe('prep-signed');
  });

  it('PREP_SIGN_FAILED uses the wire slug', () => {
    expect(MESSAGE_TYPES.PREP_SIGN_FAILED).toBe('prep-sign-failed');
  });

  it('does not collide with existing slugs', () => {
    const values = Object.values(MESSAGE_TYPES);
    const unique = new Set(values);
    expect(unique.size).toBe(values.length);
  });

  it('PrepSignedPayload + PrepSignFailedPayload types compile', () => {
    const ok: PrepSignedPayload = { prep_id: 'p-1' };
    const fail: PrepSignFailedPayload = { prep_id: 'p-1', error: 'bad_signature', message: 'mismatched name' };
    expect(ok.prep_id).toBe('p-1');
    expect(fail.error).toBe('bad_signature');
  });
});
