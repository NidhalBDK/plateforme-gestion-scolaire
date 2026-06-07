import { test as base, expect } from '@playwright/test';
import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';

const NYC_DIR = path.resolve(process.cwd(), '.nyc_output');

export const test = base.extend({
  page: async ({ page }, use) => {
    await use(page);
    // Après le test : récupère la couverture accumulée dans la page (si présente)
    try {
      const coverage = await page.evaluate(() => window.__coverage__);
      if (coverage) {
        await fs.mkdir(NYC_DIR, { recursive: true });
        const id = crypto.randomBytes(8).toString('hex');
        await fs.writeFile(path.join(NYC_DIR, `coverage-${id}.json`), JSON.stringify(coverage));
      }
    } catch {
      // pas de couverture (mode non instrumenté) → on ignore
    }
  },
});

export { expect };
