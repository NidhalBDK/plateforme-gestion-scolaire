import { defineConfig } from 'vite';

const plugins = [];
if (process.env.VITE_COVERAGE === 'true') {
  const { default: istanbul } = await import('vite-plugin-istanbul');
  plugins.push(istanbul({
    include: 'src/**/*.js',
    exclude: ['node_modules', 'src/api/supabase.js'],
    extension: ['.js'],
    requireEnv: false,
  }));
}

export default defineConfig({
  plugins,
  root: 'frontend-scolarite',
  build: { outDir: 'dist' },
  server: { port: 5174, strictPort: true },
  preview: { port: 5174 },
  optimizeDeps: { include: ['localbase'] },
});