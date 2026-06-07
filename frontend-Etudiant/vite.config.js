// vite.config.js
// Active l'instrumentation Istanbul si VITE_COVERAGE=true
// pour la génération du rapport de couverture NYC après les tests Playwright.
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
  root: '.',
  build: { outDir: 'dist' },
  server: { port: 3000, strictPort: true },
  preview: { port: 3000 },
  optimizeDeps: { include: ['localbase'] },
});
