import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@keyboard-fixer/core': resolve(__dirname, 'packages/keyboard-core/src/index.ts'),
    },
  },
  test: {
    include: ['packages/keyboard-core/tests/**/*.test.ts'],
    environment: 'node',
  },
});
