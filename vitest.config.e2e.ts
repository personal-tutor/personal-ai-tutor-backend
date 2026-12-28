import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    // graphql 16 ships CommonJS and ESM builds. Vite picks ESM for the tests,
    // Node picks CommonJS for Nest, and two copies cannot share a schema.
    alias: [{ find: /^graphql$/, replacement: 'graphql/index.js' }],
  },
  test: { globals: true, include: ['test/**/*.e2e-spec.ts'] },
});
