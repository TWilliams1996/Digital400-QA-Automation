const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');

class LoginPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.logo = page.locator('.orangehrm-login-branding img');
    this.usernameInput = page.locator('input[name="username"]');
    this.passwordInput = page.locator('input[name="password"]');
    this.loginButton = page.locator('button[type="submit"]');
    this.forgotPasswordLink = page.locator('.orangehrm-login-forgot p');
    this.loginTitle = page.locator('.orangehrm-login-title');
    this.usernameLabel = page.locator('label').filter({ hasText: 'Username' });
    this.passwordLabel = page.locator('label').filter({ hasText: 'Password' });
    this.credentialHints = page.locator('.orangehrm-login-form p');
  }

  /** Navigate to the login page */
  async navigate() {
    await this.page.goto('/web/index.php/auth/login');
    await this.waitForPageLoad();
  }

  /** Verify the login screen is displayed */
  async verifyLoginScreenDisplayed() {
    await expect(this.usernameInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeVisible();
  }

  /** Verify all items on the login screen */
  async verifyLoginScreenItems() {
    // Logo
    await expect(this.logo).toBeVisible();

    // Input fields
    await expect(this.usernameInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();

    // Labels
    await expect(this.usernameLabel).toBeVisible();
    await expect(this.passwordLabel).toBeVisible();

    // Login button
    await expect(this.loginButton).toBeVisible();
    await expect(this.loginButton).toHaveText('Login');

    // Forgot password
    await expect(this.forgotPasswordLink).toBeVisible();
    await expect(this.forgotPasswordLink).toHaveText('Forgot your password?');
  }

  /**
   * Login with given credentials
   * @param {string} username
   * @param {string} password
   */
  async login(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
    await this.waitForPageLoad();
  }
}

module.exports = { LoginPage };
