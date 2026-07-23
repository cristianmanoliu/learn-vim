import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  server: { open: false },
  build: { outDir: 'dist' },
});
