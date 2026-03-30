const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { DashboardPage } = require('../pages/DashboardPage');
const { AdminPage } = require('../pages/AdminPage');
const { PIMPage } = require('../pages/PIMPage');
const testData = require('../test-data/testData.json');
const { generateUniqueUsername } = require('../utils/helpers');

test.describe.serial('Exercise 01 - OrangeHRM UI Automation', () => {
  /** @type {import('@playwright/test').Page} */
  let page;
  /** @type {LoginPage} */
  let loginPage;
  /** @type {DashboardPage} */
  let dashboardPage;
  /** @type {AdminPage} */
  let adminPage;
  /** @type {PIMPage} */
  let pimPage;

  let uniqueUsername;
  let employeeFullName;

  test.beforeAll(async ({ browser }) => {
    const context = await browser.newContext();
    page = await context.newPage();
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    adminPage = new AdminPage(page);
    pimPage = new PIMPage(page);
    uniqueUsername = generateUniqueUsername();
    employeeFullName = `${testData.newEmployee.firstName} ${testData.newEmployee.lastName}`;
  });

  test.afterAll(async () => {
    await page.close();
  });

  // ── TC01: Navigate to URL & verify login screen ────────────────────
  test('TC01 - Navigate to URL and verify login screen', async () => {
    await loginPage.navigate();
    await expect(page).toHaveURL(/auth\/login/);
    await loginPage.verifyLoginScreenDisplayed();
  });

  // ── TC02: Verify items in the login screen ─────────────────────────
  test('TC02 - Verify items in the login screen', async () => {
    await loginPage.verifyLoginScreenItems();
  });

  // ── TC03: Login to the application ─────────────────────────────────
  test('TC03 - Login to the application', async () => {
    await loginPage.login(testData.login.username, testData.login.password);
  });

  // ── TC04: Verify user navigates to Dashboard ───────────────────────
  test('TC04 - Verify user navigates to the Dashboard', async () => {
    await dashboardPage.verifyDashboardDisplayed();
  });

  // ── TC05: Verify all 7 section headers in the dashboard ────────────
  test('TC05 - Verify all 7 section headers in the dashboard', async () => {
    await dashboardPage.verifySectionHeaders(testData.dashboard.sectionHeaders);
  });

  // ── TC06: Verify left-side menu items ──────────────────────────────
  test('TC06 - Verify left-side menu items', async () => {
    await dashboardPage.verifyLeftSideMenuItems(testData.dashboard.menuItems);
  });

  // ── TC07: Verify items in my account drop-down ─────────────────────
  test('TC07 - Verify items in my account dropdown', async () => {
    await dashboardPage.verifyAccountDropdownItems(
      testData.dashboard.accountDropdownItems
    );
  });

  // ── TC08: Navigate to About and verify details ─────────────────────
  test('TC08 - Navigate to About and verify details', async () => {
    await dashboardPage.navigateToAbout();
    await dashboardPage.verifyAboutDetails();
    await dashboardPage.closeAboutDialog();
  });

  // ── TC09: Navigate to Admin panel from left-side menu ──────────────
  test('TC09 - Navigate to the Admin panel from the left-side menu', async () => {
    await dashboardPage.navigateToMenu('Admin');
    await adminPage.verifyAdminPageDisplayed();
  });

  // ── TC10: Add an employee ──────────────────────────────────────────
  test('TC10 - Add an employee', async () => {
    // Step 1 – Create employee record in PIM
    await dashboardPage.navigateToMenu('PIM');
    await pimPage.addEmployee(
      testData.newEmployee.firstName,
      testData.newEmployee.lastName
    );

    // Step 2 – Create a system user in Admin for that employee
    await dashboardPage.navigateToMenu('Admin');
    await adminPage.addUser({
      userRole: testData.newEmployee.userRole,
      employeeName: testData.newEmployee.firstName,
      status: testData.newEmployee.status,
      username: uniqueUsername,
      password: testData.newEmployee.password,
    });
  });

  // ── TC11: Search by username ───────────────────────────────────────
  test('TC11 - Search for the added employee by username', async () => {
    await adminPage.searchByUsername(uniqueUsername);
    await adminPage.verifySearchResultContains(uniqueUsername);
    await adminPage.resetSearch();
  });

  // ── TC12: Search by user role ──────────────────────────────────────
  test('TC12 - Search for the added employee by user role', async () => {
    await adminPage.searchByUserRole(testData.newEmployee.userRole);
    await adminPage.verifySearchResultsExist();
    await adminPage.resetSearch();
  });

  // ── TC13: Search by employee name ──────────────────────────────────
  test('TC13 - Search for the added employee by employee name', async () => {
    await adminPage.searchByEmployeeName(employeeFullName);
    await adminPage.verifySearchResultContainsEmployee(employeeFullName);
    await adminPage.resetSearch();
  });

  // ── TC14: Delete the added employee ────────────────────────────────
  test('TC14 - Delete the added employee', async () => {
    await adminPage.searchByUsername(uniqueUsername);
    await adminPage.deleteUser(uniqueUsername);
    await adminPage.verifyUserDeleted(uniqueUsername);
  });

  // ── TC15: Log out from the application ─────────────────────────────
  test('TC15 - Log out from the application', async () => {
    await dashboardPage.logout();
    await loginPage.verifyLoginScreenDisplayed();
  });
});
