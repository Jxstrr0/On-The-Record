// Vite builds the game into dist/, which the deploy workflow publishes.
// base './' keeps every link relative, so the build works at any address.
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

// The four-number version players see lives in VERSION (see CLAUDE.md).
const version = readFileSync(new URL('./VERSION', import.meta.url), 'utf8').trim();

export default defineConfig({
  base: './',
  define: {
    __GAME_VERSION__: JSON.stringify(version),
  },
  build: {
    target: 'es2022',
    outDir: 'dist',
    assetsInlineLimit: 0,
  },
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
