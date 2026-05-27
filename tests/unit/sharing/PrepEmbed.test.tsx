// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { act } from 'react';
import { PrepEmbed } from '../../../src/sharing/PrepEmbed';

const PREP = {
  prepId: 'p-1',
  embedUrl: 'https://portify.test/sharing/embed/agreement_sign/p-1',
  status: 'prepared' as const,
};

describe('PrepEmbed', () => {
  let onSigned: ReturnType<typeof vi.fn>;
  let onFailed: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    onSigned = vi.fn();
    onFailed = vi.fn();
  });

  afterEach(() => { vi.restoreAllMocks(); });

  it('renders an iframe with the embed URL', () => {
    render(<PrepEmbed prepResult={PREP} title="Sign here" />);
    const iframe = screen.getByTitle('Sign here') as HTMLIFrameElement;
    expect(iframe.src).toBe(PREP.embedUrl);
  });

  it('fires onSigned when a prep-signed message arrives from the right origin and prep_id', () => {
    render(<PrepEmbed prepResult={PREP} onSigned={onSigned} onFailed={onFailed} />);
    act(() => {
      window.dispatchEvent(new MessageEvent('message', {
        origin: 'https://portify.test',
        data: { type: 'prep-signed', prep_id: 'p-1' },
      }));
    });
    expect(onSigned).toHaveBeenCalledWith({ prepId: 'p-1' });
    expect(onFailed).not.toHaveBeenCalled();
  });

  it('fires onFailed on prep-sign-failed', () => {
    render(<PrepEmbed prepResult={PREP} onSigned={onSigned} onFailed={onFailed} />);
    act(() => {
      window.dispatchEvent(new MessageEvent('message', {
        origin: 'https://portify.test',
        data: { type: 'prep-sign-failed', prep_id: 'p-1', error: 'mismatch', message: 'name mismatch' },
      }));
    });
    expect(onFailed).toHaveBeenCalledWith({ prepId: 'p-1', error: 'mismatch', message: 'name mismatch' });
    expect(onSigned).not.toHaveBeenCalled();
  });

  it('ignores messages from the wrong origin', () => {
    render(<PrepEmbed prepResult={PREP} onSigned={onSigned} />);
    act(() => {
      window.dispatchEvent(new MessageEvent('message', {
        origin: 'https://attacker.test',
        data: { type: 'prep-signed', prep_id: 'p-1' },
      }));
    });
    expect(onSigned).not.toHaveBeenCalled();
  });

  it('ignores messages with a different prep_id', () => {
    render(<PrepEmbed prepResult={PREP} onSigned={onSigned} />);
    act(() => {
      window.dispatchEvent(new MessageEvent('message', {
        origin: 'https://portify.test',
        data: { type: 'prep-signed', prep_id: 'p-OTHER' },
      }));
    });
    expect(onSigned).not.toHaveBeenCalled();
  });

  it('fires onSigned only once even on duplicate messages', () => {
    render(<PrepEmbed prepResult={PREP} onSigned={onSigned} />);
    act(() => {
      window.dispatchEvent(new MessageEvent('message', {
        origin: 'https://portify.test',
        data: { type: 'prep-signed', prep_id: 'p-1' },
      }));
      window.dispatchEvent(new MessageEvent('message', {
        origin: 'https://portify.test',
        data: { type: 'prep-signed', prep_id: 'p-1' },
      }));
    });
    expect(onSigned).toHaveBeenCalledTimes(1);
  });
});
