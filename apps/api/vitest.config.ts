import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  // Resolves the path aliases declared in tsconfig.json, including the ones
  // added by `nest g library`. Requires Vite 8, which ships this option.
  // Explicit aliases keep `#…` on src during tests (package.json default → dist).
  resolve: {
    tsconfigPaths: true,
    alias: {
      '#platform': path.join(rootDir, 'src/platform'),
      '#modules': path.join(rootDir, 'src/modules'),
    },
  },
  test: {
    globals: true,
    root: './',
    include: ['**/*.spec.ts'],
  },
});
