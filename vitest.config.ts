import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      // next/navigation isn't installed in this package; tests vi.mock() it,
      // but the import-analysis pass still needs a resolvable id. Point at a
      // tiny stub module so transforms succeed before the mock kicks in.
      'next/navigation': path.resolve(__dirname, 'tests/stubs/next-navigation.ts'),
    },
  },
  test: {
    environment: 'node',
    globals: false,
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    environmentMatchGlobs: [
      ['tests/unit/hooks/**', 'jsdom'],
      ['tests/unit/sharing/multiAccountAutoAdd.test.ts', 'jsdom'],
      ['tests/unit/sharing/HandoffLanding.test.tsx', 'jsdom'],
      ['tests/unit/sharing/useHandoffArrival.test.tsx', 'jsdom'],
      ['tests/unit/sharing/PrepEmbed.test.tsx', 'jsdom'],
    ],
  },
});
