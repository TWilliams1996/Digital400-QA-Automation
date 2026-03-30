const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');

class PIMPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.addButton = page.locator('.oxd-button--secondary').filter({ hasText: /Add/ });
    this.firstNameInput = page.locator('input[name="firstName"]');
    this.middleNameInput = page.locator('input[name="middleName"]');
    this.lastNameInput = page.locator('input[name="lastName"]');
    this.saveButton = page.locator('button[type="submit"]');
  }

  /**
   * Add a new employee via PIM
   * @param {string} firstName
   * @param {string} lastName
   */
  async addEmployee(firstName, lastName) {
    await this.addButton.click();
    await this.waitForPageLoad();

    // Verify Add Employee form
    await expect(this.firstNameInput).toBeVisible({ timeout: 10000 });

    // Fill employee details
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);

    // Save
    await this.saveButton.first().click();
    await this.waitForSuccessToast();
    await this.waitForPageLoad();

    // Wait for redirect to employee details page
    await this.page.waitForURL(/viewPersonalDetails/, { timeout: 30000 });
  }
}

module.exports = { PIMPage };
