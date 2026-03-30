# OrangeHRM Automation – Copilot Instructions

## Project Overview
Playwright UI automation framework for OrangeHRM using Page Object Model (POM) with JavaScript.

## Architecture
- **pages/** – Page Object classes extending `BasePage`
- **tests/** – Spec files using `test.describe.serial` for E2E flows
- **test-data/** – JSON test data files
- **utils/** – Reusable helpers and constants

## Conventions
- All page objects extend `BasePage` which provides `fillInput()`, `selectDropdown()`, `fillAutocomplete()`, `navigateToMenu()`, `waitForSuccessToast()`
- Form fields are located by label text using `.oxd-input-group` with `label.oxd-label`
- OrangeHRM uses OXD design system: `.oxd-select-text`, `.oxd-autocomplete-option`, `.oxd-table`, `.oxd-button`
- Test data is kept in `test-data/testData.json` – never hard-code credentials or test values
- Tests use `test.describe.serial` to maintain browser state across sequential test steps

## Key Locator Patterns
- Text inputs: `input[name="..."]` or label-based via `getFormGroup(label).locator('input')`
- Dropdowns: click `.oxd-select-text` → pick `.oxd-select-option span`
- Autocomplete: type in input → wait for `.oxd-autocomplete-option` → click first match
- Sidebar menu: `.oxd-main-menu-item span` filtered by exact text
- User dropdown: `.oxd-userdropdown-tab` → `.oxd-dropdown-menu a`

## Running
```bash
npm test                    # all browsers
npm run test:chromium       # chromium only
npm run test:headed         # headed mode
npm run report              # view HTML report
```
