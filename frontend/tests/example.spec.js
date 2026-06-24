import { test, expect } from '@playwright/test';

test('homepage', async ({ page }) => {
  await page.goto('http://localhost:5173');
  await page.waitForTimeout(3000);
});