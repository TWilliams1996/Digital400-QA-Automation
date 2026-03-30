import { test, expect } from '@playwright/test';

test('Valid Credentials Using Login to the DRisk Application', async ({ page }) => {
  await page.goto('https://aca-isec-frontend-dev.wonderfulpebble-f3670b38.southindia.azurecontainerapps.io/');
  
  await expect(page).toHaveTitle('DRisk');
  await expect(page.getByRole('img', { name: 'DRisk Logo' })).toBeVisible();
  
  await page.getByRole('textbox', { name: 'User Name or email*' }).fill('admin@digital400.com');
  await expect(page.getByRole('textbox', { name: 'User Name or email*' })).toHaveValue('admin@digital400.com');
  
  await page.getByRole('textbox', { name: 'Password*' }).fill('Admin@dialog1');
  await expect(page.getByRole('textbox', { name: 'Password*' })).toHaveValue('Admin@dialog1');
  
  await page.locator('button').filter({ hasText: 'Login' }).click();
  await expect(page).toHaveURL(/compliance-management/);
});