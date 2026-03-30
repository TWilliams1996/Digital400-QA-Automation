const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');

class DashboardPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.dashboardContent = page.locator('.oxd-layout-context');
    this.menuItems = page.locator('.oxd-main-menu-item span');
    this.userDropdownMenu = page.locator('.oxd-dropdown-menu');
    this.aboutDialog = page.locator('.oxd-dialog-sheet');
  }

  /** Verify the dashboard page is displayed */
  async verifyDashboardDisplayed() {
    await expect(this.page).toHaveURL(/dashboard/, { timeout: 30000 });
    const title = await this.getPageTitle();
    expect(title.trim()).toBe('Dashboard');
  }

  /**
   * Verify all 7 section headers in the dashboard
   * @param {string[]} expectedHeaders
   */
  async verifySectionHeaders(expectedHeaders) {
    for (const header of expectedHeaders) {
      await expect(
        this.dashboardContent.getByText(header, { exact: false }).first()
      ).toBeVisible({ timeout: 15000 });
    }
  }

  /**
   * Verify left-side menu items
   * @param {string[]} expectedItems
   */
  async verifyLeftSideMenuItems(expectedItems) {
    for (const item of expectedItems) {
      const menuItem = this.menuItems.filter({
        hasText: new RegExp(`^${item}$`),
      });
      await expect(menuItem).toBeVisible();
    }
  }

  /**
   * Verify items in account dropdown
   * @param {string[]} expectedItems
   */
  async verifyAccountDropdownItems(expectedItems) {
    await this.userDropdownTab.click();
    await expect(this.userDropdownMenu).toBeVisible();

    for (const item of expectedItems) {
      const dropdownItem = this.userDropdownMenu
        .locator('a, .oxd-userdropdown-link')
        .filter({ hasText: item });
      await expect(dropdownItem).toBeVisible();
    }

    // Close dropdown
    await this.topbarBreadcrumb.click();
  }

  /** Open About dialog from user dropdown */
  async navigateToAbout() {
    await this.userDropdownTab.click();
    await expect(this.userDropdownMenu).toBeVisible();
    await this.userDropdownMenu
      .locator('a')
      .filter({ hasText: 'About' })
      .click();
    await expect(this.aboutDialog).toBeVisible();
  }

  /** Verify details in the About dialog */
  async verifyAboutDetails() {
    await expect(this.aboutDialog).toBeVisible();
    await expect(
      this.aboutDialog.getByText('OrangeHRM', { exact: false }).first()
    ).toBeVisible();
    await expect(
      this.aboutDialog.getByText('Version', { exact: false }).first()
    ).toBeVisible();
    await expect(
      this.aboutDialog.getByText('Active Employees', { exact: false }).first()
    ).toBeVisible();
    await expect(
      this.aboutDialog
        .getByText('Employees Terminated', { exact: false })
        .first()
    ).toBeVisible();
  }

  /** Close the About dialog */
  async closeAboutDialog() {
    const closeBtn = this.aboutDialog.locator('.oxd-dialog-close-button-position');
    await closeBtn.waitFor({ state: 'visible', timeout: 5000 });
    await closeBtn.click();
    await expect(this.aboutDialog).toBeHidden({ timeout: 15000 });
  }

  /** Logout from the application */
  async logout() {
    await this.userDropdownTab.click();
    await expect(this.userDropdownMenu).toBeVisible();
    await this.userDropdownMenu
      .locator('a')
      .filter({ hasText: 'Logout' })
      .click();
    await this.waitForPageLoad();
  }
}

module.exports = { DashboardPage };
