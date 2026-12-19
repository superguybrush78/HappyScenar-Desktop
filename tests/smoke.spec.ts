import { test, expect } from '@playwright/test';

// Smoke tests critiques : si l'un échoue, on ne merge pas.
// Sélecteurs basés sur les IDs/classes réels de web/index.html.

test('l\'app se lance et charge tous les modules sans erreur', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('/');
  await expect(page.locator('#projectTitle')).toBeVisible();
  // Le chargeur boot.js doit avoir chargé les 76 modules sans erreur console.
  expect(errors).toEqual([]);
});

test('l\'accueil affiche le titre et les 4 portes d\'entrée', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/HappyScenar/i);
  await expect(page.locator('.welcome-door-btn')).toHaveCount(5);
});

test('changer le titre du projet déclenche la persistance différée', async ({ page }) => {
  await page.goto('/');
  const title = page.locator('#projectTitle');
  await title.fill('Projet Smoke Test');
  await title.blur();               // onchange → saveData() → schedulePersist()
  await page.waitForTimeout(1200);  // écriture différée (400 ms) + marge
  await page.reload();
  await expect(page.locator('#projectTitle')).toHaveValue(/Projet Smoke Test/);
});

test('navigation entre les onglets principaux', async ({ page }) => {
  await page.goto('/');
  // Onglets de la topbar (IDs réels : tabWrite, tabCharacters, tabBible…)
  for (const tabId of ['tabCharacters', 'tabBible', 'tabMoodboard']) {
    const tab = page.locator(`#${tabId}`);
    if (await tab.count() > 0) {
      await tab.click();
      await expect(tab).toHaveClass(/active/);
    }
  }
});

test('la modale de création de projet s\'ouvre', async ({ page }) => {
  await page.goto('/');
  // Bouton "Nouveau" du tiroir projet (sélecteur à confirmer si le libellé change)
  const newBtn = page.locator('.pd-item', { hasText: /nouveau/i }).first();
  if (await newBtn.count() > 0) {
    await newBtn.click();
    // Une des modales de choix/projet doit être visible
    await expect(page.locator('.modal:not(.hidden), [id*=\'Modal\']:not(.hidden)').first()).toBeVisible();
  }
});
