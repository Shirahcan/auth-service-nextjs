// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useHandoffArrival } from '../../../src/hooks/useHandoffArrival';

const replaceMock = vi.fn();
let searchParamsValue = new URLSearchParams();
let pathnameValue = '/dashboard';

vi.mock('next/navigation.js', () => ({
  useRouter: () => ({ replace: replaceMock }),
  useSearchParams: () => searchParamsValue,
  usePathname: () => pathnameValue,
}));

describe('useHandoffArrival', () => {
  beforeEach(() => {
    replaceMock.mockReset();
    searchParamsValue = new URLSearchParams();
    pathnameValue = '/dashboard';
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('returns null toast when no _toast param', () => {
    const { result } = renderHook(() => useHandoffArrival());
    expect(result.current.toast).toBeNull();
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it('returns decoded toast and scrubs param', () => {
    searchParamsValue = new URLSearchParams('?_toast=Now+viewing+as+Jane+Doe&foo=bar');
    pathnameValue = '/dashboard';
    const { result } = renderHook(() => useHandoffArrival());
    expect(result.current.toast).toBe('Now viewing as Jane Doe');
    expect(replaceMock).toHaveBeenCalledOnce();
    const calledWith = replaceMock.mock.calls[0][0] as string;
    expect(calledWith.startsWith('/dashboard?')).toBe(true);
    expect(calledWith).toContain('foo=bar');
    expect(calledWith).not.toContain('_toast');
  });

  it('scrubs to bare pathname when _toast is the only param', () => {
    searchParamsValue = new URLSearchParams('?_toast=Hello');
    pathnameValue = '/cases/42';
    const { result } = renderHook(() => useHandoffArrival());
    expect(result.current.toast).toBe('Hello');
    expect(replaceMock).toHaveBeenCalledWith('/cases/42');
  });

  it('only fires once per mount even if rerendered', () => {
    searchParamsValue = new URLSearchParams('?_toast=Hi');
    const { rerender } = renderHook(() => useHandoffArrival());
    rerender();
    rerender();
    expect(replaceMock).toHaveBeenCalledTimes(1);
  });
});
