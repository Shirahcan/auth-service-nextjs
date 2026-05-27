import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: false,
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    environmentMatchGlobs: [
      ['tests/unit/hooks/**', 'jsdom'],
      ['tests/unit/sharing/multiAccountAutoAdd.test.ts', 'jsdom'],
      ['tests/unit/sharing/HandoffLanding.test.tsx', 'jsdom'],
      ['tests/unit/sharing/useHandoffArrival.test.tsx', 'jsdom'],
    ],
  },
});
