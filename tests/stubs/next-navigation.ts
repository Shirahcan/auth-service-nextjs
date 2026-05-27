// Minimal stub of next/navigation for the package's own vitest runs.
// Real consumers depend on the actual next package; this stub only exists
// so the package's test suite can resolve the import. Each test that
// touches one of these hooks calls vi.mock('next/navigation', () => ...)
// to inject the behavior it wants.

export function useRouter(): { replace: (url: string) => void; push: (url: string) => void } {
  return { replace: () => {}, push: () => {} };
}

export function usePathname(): string {
  return '/';
}

export function useSearchParams(): URLSearchParams {
  return new URLSearchParams();
}
