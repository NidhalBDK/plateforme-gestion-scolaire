import { defineConfig } from 'vite';
export default defineConfig({
  root: 'frontend-scolarite',
  server: { port: 5174, open: true },
  build: { outDir: '../dist-scolarite' }
});
