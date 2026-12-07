import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Relative base so the build works at any GitHub Pages path (username.github.io/repo-name/).
// Two pages: the game (index.html) and the body-type lineup (bodies.html).
export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        bodies: resolve(import.meta.dirname, 'bodies.html'),
      },
    },
  },
});
