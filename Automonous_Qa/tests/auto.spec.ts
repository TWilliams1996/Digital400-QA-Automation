import { test, expect } from '@playwright/test';

test('SauceDemo Login Validation', async ({ page }) => {
  // Step 1: Navigate to the site
  await page.goto('https://www.saucedemo.com/');

  // Step 2: Login with user "standard_user" and "secret_sauce"
  await page.fill('#user-name', 'standard_user');
  await page.fill('#password', 'secret_sauce');
  await page.click('#login-button');

  // Step 3: Verify that the user reaches the swag Labs page
  await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');

  // Step 4: Verify that the "Add to Cart" button is present for the "Sauce Labs Backpack"
  const addToCartButton = page.locator('#add-to-cart-sauce-labs-backpack');
  await expect(addToCartButton).toBeVisible();

  // Step 5: Click the "Add to Cart" button for the "Sauce Labs Backpack"
  await addToCartButton.click();

  // Step 6: Verify that the cart icon badge shows "1"
  const cartBadge = page.locator('.shopping_cart_badge');
  await expect(cartBadge).toHaveText('1');

  // Step 7: Click the cart icon to navigate to the cart page
  await cartBadge.click();
  await expect(page).toHaveURL('https://www.saucedemo.com/cart.html');
});