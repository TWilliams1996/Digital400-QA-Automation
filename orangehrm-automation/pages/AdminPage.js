const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');

class AdminPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.addButton = page.locator('.oxd-button--secondary').filter({ hasText: /Add/ });
    this.searchButton = page.locator('button[type="submit"]').filter({ hasText: 'Search' });
    this.resetButton = page.locator('button[type="reset"]').filter({ hasText: 'Reset' });
    this.recordsTable = page.locator('.oxd-table');
    this.tableRows = page.locator('.oxd-table-body .oxd-table-row');
    this.noRecordsText = page.getByText('No Records Found');
    this.deleteConfirmButton = page.locator('.orangehrm-modal-footer button').filter({ hasText: /Yes, Delete/ });
    this.saveButton = page.locator('button[type="submit"]').filter({ hasText: 'Save' });
  }

  /** Verify Admin page is displayed */
  async verifyAdminPageDisplayed() {
    await expect(this.page).toHaveURL(/admin\/viewSystemUsers/, { timeout: 15000 });
    const title = await this.getPageTitle();
    expect(title.trim()).toContain('Admin');
  }

  /**
   * Add a new system user
   * @param {Object} userData
   * @param {string} userData.userRole
   * @param {string} userData.employeeName
   * @param {string} userData.status
   * @param {string} userData.username
   * @param {string} userData.password
   */
  async addUser(userData) {
    await this.addButton.click();
    await this.waitForPageLoad();

    // User Role
    await this.selectDropdown('User Role', userData.userRole);

    // Employee Name (autocomplete)
    await this.fillAutocomplete('Employee Name', userData.employeeName);

    // Status
    await this.selectDropdown('Status', userData.status);

    // Username
    await this.fillInput('Username', userData.username);

    // Password
    await this.fillInput('Password', userData.password);

    // Confirm Password
    await this.fillInput('Confirm Password', userData.password);

    // Save
    await this.saveButton.click();
    await this.waitForSuccessToast();
    await this.waitForPageLoad();
  }

  /**
   * Search by username
   * @param {string} username
   */
  async searchByUsername(username) {
    await this.fillInput('Username', username);
    await this.searchButton.click();
    await this.waitForPageLoad();
  }

  /**
   * Search by user role
   * @param {string} userRole
   */
  async searchByUserRole(userRole) {
    await this.selectDropdown('User Role', userRole);
    await this.searchButton.click();
    await this.waitForPageLoad();
  }

  /**
   * Search by employee name
   * @param {string} employeeName
   */
  async searchByEmployeeName(employeeName) {
    const searchTerm = employeeName.split(' ')[0];
    await this.fillAutocomplete('Employee Name', searchTerm);
    await this.searchButton.click();
    await this.waitForPageLoad();
  }

  /** Reset all search filters */
  async resetSearch() {
    await this.resetButton.click();
    await this.waitForPageLoad();
  }

  /**
   * Verify search results contain the username
   * @param {string} username
   */
  async verifySearchResultContains(username) {
    const row = this.tableRows.filter({ hasText: username });
    await expect(row.first()).toBeVisible({ timeout: 10000 });
  }

  /**
   * Verify search results contain employee name
   * @param {string} employeeName
   */
  async verifySearchResultContainsEmployee(employeeName) {
    const firstName = employeeName.split(' ')[0];
    const row = this.tableRows.filter({ hasText: firstName });
    await expect(row.first()).toBeVisible({ timeout: 10000 });
  }

  /** Verify at least one search result exists */
  async verifySearchResultsExist() {
    await expect(this.tableRows.first()).toBeVisible({ timeout: 10000 });
  }

  /**
   * Delete a user from the current table results
   * @param {string} username
   */
  async deleteUser(username) {
    const row = this.tableRows.filter({ hasText: username }).first();
    await expect(row).toBeVisible();

    // Click the trash icon in the row
    await row.locator('.bi-trash').click();

    // Confirm deletion
    await expect(this.deleteConfirmButton).toBeVisible();
    await this.deleteConfirmButton.click();
    await this.waitForSuccessToast();
  }

  /**
   * Verify user was deleted by searching and expecting no results
   * @param {string} username
   */
  async verifyUserDeleted(username) {
    await this.resetSearch();
    await this.fillInput('Username', username);
    await this.searchButton.click();
    await this.waitForPageLoad();
    await expect(this.noRecordsText).toBeVisible({ timeout: 10000 });
  }
}

module.exports = { AdminPage };
