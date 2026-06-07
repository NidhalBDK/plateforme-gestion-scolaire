// tests/coverage-fixture.js
// Fixture Playwright qui collecte la couverture Istanbul (window.__coverage__)
// et l'écrit dans .nyc_output pour le rapport NYC (npm run coverage:report).

import { test as base, expect } from '@playwright/test';
import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';

const NYC_DIR = path.resolve(process.cwd(), '.nyc_output');

export const test = base.extend({
  page: async ({ page }, use) => {
    await use(page);
    try {
      const coverage = await page.evaluate(() => window.__coverage__);
      if (coverage) {
        await fs.mkdir(NYC_DIR, { recursive: true });
        const id = crypto.randomBytes(8).toString('hex');
        await fs.writeFile(path.join(NYC_DIR, `coverage-${id}.json`), JSON.stringify(coverage));
      }
    } catch { /* pas de couverture en mode non instrumenté */ }
  },
});

export { expect };
