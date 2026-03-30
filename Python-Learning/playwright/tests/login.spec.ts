

import { test, expect } from '@playwright/test';

test('valid login', async ({ page }) => {
    await page.goto('https://example.com/login');
    await page.fill('#email', 'username@example.com');
    await page.fill('#password', 'correct_password');
    await page.click('#login-button');
    await expect(page).toHaveURL('https://example.com/dashboard');
});

test('invalid password', async ({ page }) => {
    await page.goto('https://example.com/login');
    await page.fill('#email', 'username@example.com');
    await page.fill('#password', 'wrong_password');
    await page.click('#login-button');
    await expect(page).not.toHaveURL('https://example.com/dashboard');
    await expect(page.locator('.error-message')).toBeVisible(); // Check for error message
});