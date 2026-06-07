// tests/inscription.spec.js
// Tests E2E Playwright de l'application d'inscription étudiante.
// Login déterministe via window.__store.__testLogin(step) : pas de dépendance
// à un compte Supabase réel ni à Docker. Chaque test repart d'un IndexedDB vide.

import { test, expect } from './coverage-fixture.js';

const BASE = 'http://localhost:3000';

// Démarre proprement : vide IndexedDB puis recharge.
async function fresh(page) {
  await page.goto(BASE);
  await page.evaluate(() => indexedDB.deleteDatabase('esiea_inscription'));
  await page.reload();
  await page.waitForFunction(() => !!window.__store, null, { timeout: 10000 });
}

// Connexion déterministe + navigation à l'étape n.
async function goToStep(page, n) {
  await fresh(page);
  await page.evaluate((step) => window.__store.__testLogin(step), n);
  await page.waitForTimeout(150);
}

test.describe('Page Login', () => {
  test('La page login affiche les blocs de connexion', async ({ page }) => {
    await fresh(page);
    await expect(page.locator('.login-card').first()).toBeVisible();
    await expect(page.locator('input[type="email"]').first()).toBeVisible();
  });

  test('Basculer sur le mode inscription affiche le bon label', async ({ page }) => {
    await fresh(page);
    const btn = page.locator('button:has-text("CRÉER UN COMPTE")');
    if (await btn.count()) {
      await btn.first().click();
      await expect(page.locator('.login-card-title').last()).toContainText('compte', { ignoreCase: true });
    }
  });

  test('Un email invalide affiche une erreur', async ({ page }) => {
    await fresh(page);
    await page.locator('input[type="email"]').first().fill('emailinvalide');
    await page.locator('.q-btn.btn-blue').last().click();
    await expect(page.locator('.form-error, .login-error').first()).toBeVisible({ timeout: 8000 });
  });
});

test.describe('Étape Admission', () => {
  test('La page Admission affiche le programme et les documents', async ({ page }) => {
    await goToStep(page, 1);
    await expect(page.locator('.esiea-page-title')).toContainText('Admission');
    await expect(page.locator('.alert-orange')).toBeVisible();
    await expect(page.locator('.programme-info')).toBeVisible();
  });

  test('La liste des documents à préparer contient 5 éléments', async ({ page }) => {
    await goToStep(page, 1);
    await expect(page.locator('.alert-orange ul li')).toHaveCount(5);
  });

  test('Le bouton Étape suivante passe à Coordonnées', async ({ page }) => {
    await goToStep(page, 1);
    await page.locator('.btn-orange').click();
    await expect(page.locator('.esiea-page-title')).toContainText('Coordonnées');
  });
});

test.describe('Étape Coordonnées', () => {
  test('La page affiche la fiche étudiant', async ({ page }) => {
    await goToStep(page, 2);
    await expect(page.locator('.esiea-page-title')).toContainText('Coordonnées');
    await expect(page.locator('.fiche-card-title').first()).toContainText('Étudiant');
  });

  test('Le bouton modifier ouvre la modale', async ({ page }) => {
    await goToStep(page, 2);
    await page.locator('.btn-icon-edit').first().click();
    await expect(page.locator('.modal-box')).toBeVisible();
  });

  test('La modale se ferme avec Annuler', async ({ page }) => {
    await goToStep(page, 2);
    await page.locator('.btn-icon-edit').first().click();
    await page.locator('.modal-footer .btn-navy-outline').click();
    await expect(page.locator('.modal-box')).toHaveCount(0);
  });

  test('La modale contient les champs du formulaire étudiant', async ({ page }) => {
    await goToStep(page, 2);
    await page.locator('.btn-icon-edit').first().click();
    await expect(page.locator('.modal-box input[type="text"]').first()).toBeVisible();
    await expect(page.locator('.modal-box input[type="date"]')).toBeVisible();
    await expect(page.locator('.modal-box input[type="email"]').first()).toBeVisible();
  });

  test('Sauvegarder la modale met à jour la fiche', async ({ page }) => {
    await goToStep(page, 2);
    await page.locator('.btn-icon-edit').first().click();
    await page.locator('.modal-box input[type="text"]').first().fill('Alice');
    await page.locator('.modal-footer .btn-blue').click();
    await expect(page.locator('.fiche-nom').first()).toContainText('Alice');
  });

  test('Bouton Ajouter un tuteur légal visible', async ({ page }) => {
    await goToStep(page, 2);
    await expect(page.locator('button:has-text("AJOUTER UN TUTEUR")')).toBeVisible();
  });

  test('Ajouter un tuteur via la modale', async ({ page }) => {
    await goToStep(page, 2);
    await page.locator('button:has-text("AJOUTER UN TUTEUR")').click();
    await expect(page.locator('.modal-box')).toBeVisible();
    const inputs = page.locator('.modal-box input[type="text"]');
    await inputs.nth(0).fill('Jean');
    await inputs.nth(1).fill('Martin');
    await page.locator('.modal-footer .btn-blue').click();
    await expect(page.locator('.fiche-nom', { hasText: 'Martin' })).toBeVisible();
  });
});

test.describe('Étape Responsables financiers', () => {
  test('La page affiche le titre', async ({ page }) => {
    await goToStep(page, 3);
    await expect(page.locator('.esiea-page-title')).toContainText('Responsables financiers');
  });

  test('Bouton Ajouter un responsable ouvre la modale', async ({ page }) => {
    await goToStep(page, 3);
    await page.locator('button:has-text("AJOUTER UN RESPONSABLE")').click();
    await expect(page.locator('.modal-box')).toBeVisible();
    await expect(page.locator('.modal-title')).toContainText('Responsable');
  });

  test('Ajouter un responsable et le voir dans la liste', async ({ page }) => {
    await goToStep(page, 3);
    await page.locator('button:has-text("AJOUTER UN RESPONSABLE")').click();
    const inputs = page.locator('.modal-box input[type="text"]');
    await inputs.nth(0).fill('Marie');
    await inputs.nth(1).fill('Dupont');
    await page.locator('.modal-footer .btn-blue').click();
    await expect(page.locator('.fiche-nom').last()).toContainText('Dupont');
  });

  test('Supprimer un responsable le retire de la liste', async ({ page }) => {
    await goToStep(page, 3);
    await page.locator('button:has-text("AJOUTER UN RESPONSABLE")').click();
    const inputs = page.locator('.modal-box input[type="text"]');
    await inputs.nth(0).fill('Marc');
    await inputs.nth(1).fill('Testsupp');
    await page.locator('.modal-footer .btn-blue').click();
    await expect(page.locator('.modal-overlay')).toHaveCount(0);
    await expect(page.locator('.fiche-nom', { hasText: 'Testsupp' })).toBeVisible();
    await page.locator('.btn-icon-delete').last().click();
    await expect(page.locator('.fiche-nom', { hasText: 'Testsupp' })).toHaveCount(0);
  });
});

test.describe('Étape Documents', () => {
  test('La page Documents s\'affiche', async ({ page }) => {
    await goToStep(page, 4);
    await expect(page.locator('.esiea-page-title')).toContainText('Documents');
  });

  test('Les zones d\'upload sont présentes', async ({ page }) => {
    await goToStep(page, 4);
    expect(await page.locator('.doc-upload-zone, input[type="file"]').count()).toBeGreaterThan(0);
  });

  test('Un fichier uploadé apparaît dans la liste', async ({ page }) => {
    await goToStep(page, 4);
    const input = page.locator('input[type="file"]').first();
    await input.setInputFiles({ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('fake') });
    await expect(page.locator('.doc-item-name')).toContainText('photo.jpg');
  });

  test('Un fichier peut être supprimé', async ({ page }) => {
    await goToStep(page, 4);
    const input = page.locator('input[type="file"]').first();
    await input.setInputFiles({ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('fake') });
    await expect(page.locator('.doc-item-name')).toBeVisible();
    await page.locator('.doc-item .btn-icon-delete').first().click();
    await expect(page.locator('.doc-item-name')).toHaveCount(0);
  });
});

test.describe('Étape Bourse + Chat', () => {
  test('La page Bourse s\'affiche', async ({ page }) => {
    await goToStep(page, 5);
    await expect(page.locator('.esiea-page-title')).toContainText('Bourse');
  });

  test('Le chat s\'ouvre via le store', async ({ page }) => {
    await goToStep(page, 5);
    await page.evaluate(() => window.__store.toggleChat());
    await expect(page.locator('.chat-window')).toBeVisible();
    await expect(page.locator('.chat-header-title')).toBeVisible();
  });

  test('Un message d\'accueil apparaît à l\'ouverture du chat', async ({ page }) => {
    await goToStep(page, 5);
    await page.evaluate(() => window.__store.toggleChat());
    await expect(page.locator('.chat-bubble-admin').first()).toBeVisible();
  });

  test('Envoyer un message dans le chat fonctionne', async ({ page }) => {
    await goToStep(page, 5);
    await page.evaluate(() => window.__store.toggleChat());
    await page.locator('.chat-input').fill('Bonjour, question sur ma bourse.');
    await page.locator('.chat-send-btn').click();
    await expect(page.locator('.chat-bubble-etudiant')).toContainText('bourse');
  });

  test('Fermer le chat', async ({ page }) => {
    await goToStep(page, 5);
    await page.evaluate(() => window.__store.toggleChat());
    await page.locator('.chat-close').click();
    await expect(page.locator('.chat-window')).toHaveCount(0);
  });
});

test.describe('Étape Confirmation', () => {
  test('La page Confirmation s\'affiche', async ({ page }) => {
    await goToStep(page, 6);
    await expect(page.locator('.esiea-page-title')).toContainText('Confirmation');
  });
});

test.describe('Persistance IndexedDB', () => {
  test('Les données saisies persistent entre les étapes', async ({ page }) => {
    await goToStep(page, 2);
    await page.locator('.btn-icon-edit').first().click();
    await page.locator('.modal-box input[type="text"]').first().fill('Alice');
    await page.locator('.modal-footer .btn-blue').click();
    await page.waitForTimeout(200);
    await page.locator('.btn-orange').click();
    await page.locator('.btn-orange-outline').click();
    await expect(page.locator('.fiche-nom').first()).toContainText('Alice');
  });
});
