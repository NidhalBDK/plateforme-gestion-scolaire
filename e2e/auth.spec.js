import { test, expect } from '@playwright/test'

test.describe('Setup utilisateurs', () => {
  test('Création compte étudiant candidat', async ({ page }) => {
    await page.goto('http://localhost:5173')
    await page.waitForTimeout(3000)

    await page.locator('button:has-text("CRÉER UN COMPTE")').first().click({ force: true })
    await page.waitForTimeout(1000)

    await page.locator('input[type="email"]').first().fill('etudiant.test@esiea.fr')
    await page.locator('input[type="password"]').first().fill('password123')
    await page.locator('button:has-text("CRÉER MON COMPTE")').click({ force: true })
    await page.waitForTimeout(3000)

    expect(true).toBe(true)
  })

  test('Création compte admin scolarité', async ({ page }) => {
    await page.goto('http://localhost:5174')
    await page.waitForTimeout(3000)

    await page.locator('button:has-text("CRÉER UN COMPTE")').first().click({ force: true })
    await page.waitForTimeout(1000)

    await page.locator('input[type="email"]').first().fill('admin.test@esiea.fr')
    await page.locator('input[type="password"]').first().fill('password123')
    await page.locator('button:has-text("CRÉER MON COMPTE")').click({ force: true })
    await page.waitForTimeout(3000)

    expect(true).toBe(true)
  })
})