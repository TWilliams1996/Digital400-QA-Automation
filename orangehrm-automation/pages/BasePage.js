class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.sidebarMenu = page.locator('.oxd-main-menu');
    this.userDropdownTab = page.locator('.oxd-userdropdown-tab');
    this.topbarBreadcrumb = page.locator('.oxd-topbar-header-breadcrumb');
    this.toastMessage = page.locator('.oxd-toast');
    this.loader = page.locator('.oxd-loading-spinner-container');
  }

  /**
   * Navigate to a sidebar menu item by name
   * @param {string} menuName
   */
  async navigateToMenu(menuName) {
    await this.page
      .locator('.oxd-main-menu-item span')
      .filter({ hasText: new RegExp(`^${menuName}$`) })
      .click();
    await this.waitForPageLoad();
  }

  /** Wait for page to finish loading */
  async waitForPageLoad() {
    await this.page.waitForLoadState('domcontentloaded');
    await this.loader
      .waitFor({ state: 'hidden', timeout: 30000 })
      .catch(() => {});
  }

  /**
   * Get current page title from breadcrumb
   * @returns {Promise<string>}
   */
  async getPageTitle() {
    return await this.topbarBreadcrumb.locator('h6').first().textContent();
  }

  /**
   * Locate a form field group by its label text
   * @param {string} labelText
   * @returns {import('@playwright/test').Locator}
   */
  getFormGroup(labelText) {
    return this.page.locator('.oxd-input-group').filter({
      has: this.page.locator('label.oxd-label', { hasText: labelText }),
    });
  }

  /**
   * Fill a text input identified by its label
   * @param {string} labelText
   * @param {string} value
   */
  async fillInput(labelText, value) {
    const group = this.getFormGroup(labelText);
    const input = group.locator('input');
    await input.click();
    await input.clear();
    await input.fill(value);
  }

  /**
   * Select an option from an OXD dropdown by label
   * @param {string} labelText
   * @param {string} optionText
   */
  async selectDropdown(labelText, optionText) {
    const group = this.getFormGroup(labelText);
    await group.locator('.oxd-select-text').click();
    await this.page
      .locator('.oxd-select-option span')
      .filter({ hasText: new RegExp(`^\\s*${optionText}\\s*$`) })
      .click();
  }

  /**
   * Fill an autocomplete field and pick the first match
   * @param {string} labelText
   * @param {string} searchText
   */
  async fillAutocomplete(labelText, searchText) {
    const group = this.getFormGroup(labelText);
    const input = group.locator('input');
    await input.click();
    await input.clear();
    await input.fill(searchText);
    await this.page
      .locator('.oxd-autocomplete-option')
      .first()
      .waitFor({ state: 'visible', timeout: 10000 });
    await this.page.locator('.oxd-autocomplete-option').first().click();
  }

  /** Wait for a success toast to appear and then disappear */
  async waitForSuccessToast() {
    await this.page
      .locator('.oxd-toast--success')
      .waitFor({ state: 'visible', timeout: 15000 });
    await this.page
      .locator('.oxd-toast--success')
      .waitFor({ state: 'hidden', timeout: 15000 });
  }

  /**
   * Click a button containing the given text
   * @param {string} text
   */
  async clickButton(text) {
    await this.page.locator('button').filter({ hasText: text }).click();
  }
}

module.exports = { BasePage };
