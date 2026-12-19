import { test, expect } from '@playwright/test';

// Smoke tests critiques : si l'un échoue, on ne merge pas.
// NOTE : les sélecteurs data-testid ci-dessous sont des propositions.
// À ajuster avec les IDs/classes réels de l'UI (voir web/index.html).

test('l\'app se lance et charge tous les modules sans erreur', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('/');
  // Le chargeur boot.js doit avoir chargé les 16 modules sans erreur console.
  expect(errors).toEqual([]);
});

test('l\'accueil affiche le titre HappyScenar', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/HappyScenar/i);
});

test('création d\'un nouveau projet, ajout d\'une scène, sauvegarde, rechargement', async ({ page }) => {
  await page.goto('/');
  // Adapter ces sélecteurs à l'UI réelle :
  // await page.click('[data-testid="new-project"]');
  // await page.fill('[data-testid="project-name"]', 'Projet Test');
  // await page.click('[data-testid="add-scene"]');
  // await expect(page.locator('[data-testid="scene-list"] .scene')).toHaveCount(1);
  // await page.keyboard.press('Control+S');
  // await page.reload();
  // await expect(page.locator('text=Projet Test')).toBeVisible();
  test.skip(true, 'Sélecteurs à adapter à l\'UI réelle (Phase 0, étape 2)');
});
