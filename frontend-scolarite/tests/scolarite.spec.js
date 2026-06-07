// tests/scolarite.spec.js
// Tests E2E Playwright du back-office scolarité.
// L'authentification réelle Supabase n'est pas requise : on utilise le hook de test
// store.__testLogin() (état connecté + données de démo) pour des tests déterministes,
// indépendants de Docker et d'un compte agent pré-créé.

import { test, expect } from './coverage-fixture.js';

// Connexion déterministe via le hook de test exposé sur window.__store.
async function login(page) {
  await page.goto('/');
  // Attendre que le store soit monté sur window
  await page.waitForFunction(() => !!window.__store, null, { timeout: 10000 });
  await page.evaluate(() => window.__store.__testLogin());
  await expect(page.locator('.stats-grid-design')).toBeVisible({ timeout: 10000 });
}

// Atteint la liste depuis l'état connecté.
async function gotoListe(page) {
  await login(page);
  await page.evaluate(() => window.__store.allerPage('liste'));
  await page.locator('.dossiers-table').waitFor({ timeout: 10000 });
}

test.describe('Back-office scolarité', () => {

  test('afficher le tableau de bord avec les 4 compteurs', async ({ page }) => {
    await login(page);
    await expect(page.locator('.stats-grid-design')).toBeVisible();
    await expect(page.locator('.stat-bloc')).toHaveCount(4);
    await expect(page.locator('.stat-bloc-label').first()).toContainText('Blocage Cursus');
    await expect(page.locator('.stat-bloc-label').nth(2)).toContainText('Paiement');
    await expect(page.locator('.exports-section')).toBeVisible();
    await expect(page.locator('.btn-export-orange')).toBeVisible();
  });

  test('naviguer vers la liste des dossiers', async ({ page }) => {
    await login(page);
    await page.locator('.stat-bloc').first().click();
    await expect(page.locator('.liste-page')).toBeVisible();
    await expect(page.locator('.filtres-top')).toBeVisible();
    await expect(page.locator('.dossiers-table tbody tr').first()).toBeVisible();
  });

  test('filtrer les dossiers par nom', async ({ page }) => {
    await gotoListe(page);
    await page.locator('.filter-input').fill('Girard');
    await expect(page.locator('.dossiers-table tbody tr')).toHaveCount(1);
    await expect(page.locator('.dossiers-table tbody tr').first()).toContainText('Girard');
    await page.locator('.filter-input').fill('');
    await expect(page.locator('.dossiers-table tbody tr').first()).toBeVisible();
  });

  test('recherche insensible à la casse', async ({ page }) => {
    await gotoListe(page);
    await page.locator('.filter-input').fill('girard');
    await expect(page.locator('.dossiers-table tbody tr').first()).toContainText('Girard');
  });

  test('afficher aucun résultat si recherche inconnue', async ({ page }) => {
    await gotoListe(page);
    await page.locator('.filter-input').fill('zzzinconnuzzz');
    await expect(page.locator('.dossiers-table tbody tr')).toHaveCount(0);
    await expect(page.locator('.liste-page')).toContainText('Aucun dossier');
  });

  test('filtrer les dossiers par campus', async ({ page }) => {
    await gotoListe(page);
    await page.locator('.filter-select').first().selectOption('Laval');
    await expect(page.locator('.dossiers-table tbody tr').first()).toBeVisible();
    await page.locator('.filter-select').first().selectOption('');
    await expect(page.locator('.dossiers-table tbody tr').first()).toBeVisible();
  });

  test('consulter le détail d\'un dossier', async ({ page }) => {
    await gotoListe(page);
    await page.locator('.btn-details-blue').first().click();
    await expect(page.locator('.detail-page')).toBeVisible();
    const tabs = ['Inscription', 'Informations générales', 'Comptabilité', 'Documents'];
    for (const tab of tabs) {
      await expect(page.locator('.tab-btn', { hasText: tab })).toBeVisible();
    }
    await page.locator('.tab-btn', { hasText: 'Documents' }).click();
    await expect(page.locator('.docs-layout')).toBeVisible();
  });

  test('changer le statut d\'un dossier', async ({ page }) => {
    await gotoListe(page);
    // Cible un dossier en attente (Girard) pour avoir le bouton Valider
    await page.locator('.btn-details-blue').first().click();
    await expect(page.locator('.detail-page')).toBeVisible();
    await page.locator('.btn-valider', { hasText: 'Valider le dossier' }).click();
    // Après validation : le bouton Valider disparaît, Remettre en attente apparaît
    await expect(page.locator('.btn-valider')).toHaveCount(0);
    await expect(page.locator('.btn-attente')).toBeVisible();
  });

  test('naviguer entre les onglets du détail', async ({ page }) => {
    await gotoListe(page);
    await page.locator('.btn-details-blue').first().click();
    await page.locator('.tab-btn', { hasText: 'Comptabilité' }).click();
    await expect(page.locator('.onglet-grid')).toBeVisible();
    await page.locator('.tab-btn', { hasText: 'Informations générales' }).click();
    await expect(page.locator('.info-card').first()).toBeVisible();
  });

  test('ouvrir la modale de modification de l\'inscription', async ({ page }) => {
    await gotoListe(page);
    await page.locator('.btn-details-blue').first().click();
    await expect(page.locator('.detail-page')).toBeVisible();
    await page.locator('.btn-modifier').first().click();
    await expect(page.locator('.modal-overlay')).toBeVisible();
    await expect(page.locator('.modal-title')).toContainText('inscription');
    // Fermeture
    await page.locator('.modal-close').click();
    await expect(page.locator('.modal-overlay')).toHaveCount(0);
  });

  test('retourner à la liste depuis le détail', async ({ page }) => {
    await gotoListe(page);
    await page.locator('.btn-details-blue').first().click();
    await page.locator('button', { hasText: 'Retour à la liste' }).click();
    await expect(page.locator('.liste-page')).toBeVisible();
  });

  test('valider un document dans l\'onglet documents', async ({ page }) => {
    await gotoListe(page);
    // Girard a 2 documents en attente
    await page.locator('.btn-details-blue').first().click();
    await page.locator('.tab-btn', { hasText: 'Documents' }).click();
    await expect(page.locator('.docs-layout')).toBeVisible();
    const btnValider = page.locator('.btn-valider-sm').first();
    await expect(btnValider).toBeVisible();
    await btnValider.click();
    await expect(page.locator('.docs-cat-valide')).toBeVisible();
  });

  test('se déconnecter', async ({ page }) => {
    await login(page);
    page.on('dialog', dialog => dialog.accept());
    await page.locator('.sidebar-logout').click();
    await expect(page.locator('.login-page')).toBeVisible();
  });

  test('la page de login affiche le formulaire', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.login-page')).toBeVisible();
    await expect(page.locator('#login-email')).toBeVisible();
    await expect(page.locator('#login-password')).toBeVisible();
    await expect(page.locator('.btn-login')).toBeVisible();
  });

  test('basculer vers le mode création de compte', async ({ page }) => {
    await page.goto('/');
    await page.locator('button', { hasText: 'CRÉER UN COMPTE' }).click();
    await expect(page.locator('.btn-login')).toContainText('CRÉER MON COMPTE');
  });
});
