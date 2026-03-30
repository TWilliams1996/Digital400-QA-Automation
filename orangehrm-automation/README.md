# OrangeHRM UI Automation Framework

Playwright-based automation framework for [OrangeHRM](https://opensource-demo.orangehrmlive.com) using the **Page Object Model (POM)** pattern.

---

## Project Structure

```
orangehrm-automation/
├── pages/                  # Page Object classes
│   ├── BasePage.js         # Common reusable page methods
│   ├── LoginPage.js        # Login page elements & actions
│   ├── DashboardPage.js    # Dashboard verifications
│   ├── AdminPage.js        # Admin / User Management
│   └── PIMPage.js          # PIM / Employee management
├── tests/                  # Test spec files
│   └── exercise01.spec.js  # Exercise 01 – full E2E flow
├── test-data/              # External test data
│   └── testData.json       # Credentials, expected values
├── utils/                  # Reusable utilities
│   ├── constants.js        # URLs, timeouts
│   └── helpers.js          # Unique ID generator, delay
├── playwright.config.js    # Playwright configuration
├── package.json
├── .env                    # Environment variables
└── README.md               # This file
```

---

## Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9

---

## Setup (A-Z)

### 1. Install dependencies

```bash
cd orangehrm-automation
npm install
```

### 2. Install Playwright browsers

```bash
npx playwright install
```

### 3. Configure environment

Edit `.env` if you need to change the base URL:

```
BASE_URL=https://opensource-demo.orangehrmlive.com
```

---

## Running Tests

### Run all tests (all browsers)

```bash
npm test
```

### Run on Chromium only

```bash
npm run test:chromium
```

### Run on Firefox only

```bash
npm run test:firefox
```

### Run on WebKit only

```bash
npm run test:webkit
```

### Run in headed mode (see the browser)

```bash
npm run test:headed
```

### Run Chromium headed

```bash
npm run test:chromium:headed
```

### Run in debug mode

```bash
npm run test:debug
```

### Run with Playwright UI

```bash
npm run test:ui
```

---

## Viewing Reports

### HTML report

```bash
npm run report
```

Reports are saved in `playwright-report/`.  
JSON results are saved in `test-results/results.json`.

---

## Test Scenarios – Exercise 01

| # | Test Case | Description |
|---|-----------|-------------|
| TC01 | Navigate to URL | Open OrangeHRM and verify login screen |
| TC02 | Verify login screen items | Logo, inputs, labels, forgot password |
| TC03 | Login | Login with Admin / admin123 |
| TC04 | Verify Dashboard | Confirm redirect to Dashboard |
| TC05 | Dashboard section headers | Verify all 7 widget headers |
| TC06 | Left-side menu items | Verify 12 sidebar menu entries |
| TC07 | Account dropdown | Verify About, Support, Change Password, Logout |
| TC08 | About dialog | Open About, verify version & employee counts |
| TC09 | Navigate to Admin | Go to Admin panel via sidebar |
| TC10 | Add employee | Create employee in PIM then system user in Admin |
| TC11 | Search by username | Search Admin by the new username |
| TC12 | Search by user role | Search Admin by ESS role |
| TC13 | Search by employee name | Search Admin by employee name |
| TC14 | Delete employee | Delete the system user and verify |
| TC15 | Logout | Logout and verify login page |

---

## Design Principles

- **Page Object Model** – Each page has its own class with locators and methods
- **Reusable base methods** – `BasePage` provides `fillInput`, `selectDropdown`, `fillAutocomplete`, `navigateToMenu`, etc.
- **External test data** – All test data in `test-data/testData.json`
- **Clean locators** – Label-based form group locators, OXD component selectors
- **HTML + JSON reporting** – Built-in Playwright reporters
- **Screenshots & video on failure** – Configured in `playwright.config.js`
