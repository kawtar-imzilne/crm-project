import { test, expect } from '@playwright/test';

test('login', async ({ page }) => {
  await page.goto('http://localhost:5173/login');

  await page.getByRole('textbox', { name: 'Adresse email' })
    .fill('kawtarimziln@gmail.com');

  await page.getByRole('textbox', { name: 'Mot de passe' })
    .fill('password123');

  await page.getByRole('button', { name: 'Se connecter' })
    .click();

  await expect(page).toHaveURL(/dashboard/);
});