import { defineConfig } from 'vite';
export default defineConfig({
  root: 'frontend-Etudiant',
  server: { port: 5173, open: true },
  build: { outDir: '../dist-etudiant' }
});
