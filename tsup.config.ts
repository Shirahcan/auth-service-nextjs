import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'components/index': 'src/components/index.ts',
    'hooks/index': 'src/hooks/index.ts',
    'sharing/index': 'src/sharing/index.ts',
    // Server-only subpath, so Next route handlers / RSC don't transitively
    // pull HandoffLanding + PrepEmbed (which carry React Context). See
    // src/sharing/server.ts for the rationale.
    'sharing/server': 'src/sharing/server.ts',
  },
  format: ['cjs', 'esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  external: ['react', 'react-dom'],
  treeshake: false,
  splitting: false,
  minify: false,
});
