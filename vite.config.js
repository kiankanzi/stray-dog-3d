import { defineConfig } from 'vite';

// A relative base lets the built site work from any folder, including GitHub Pages project sites.
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 900,
  },
});
