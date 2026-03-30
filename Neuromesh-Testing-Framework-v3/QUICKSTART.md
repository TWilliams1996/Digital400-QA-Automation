# Quick Start Guide

Get started with the Neuromesh Testing Framework in 5 minutes!

## Prerequisites ✅

- [ ] Node.js 18+ installed (`node --version`)
- [ ] npm 9+ installed (`npm --version`)
- [ ] VS Code installed (recommended)
- [ ] Azure API Logger access: `https://apilogger-digitalhub.azurewebsites.net/`

## Step 1: Install Dependencies (1 minute)

```bash
npm install
```

This installs:
- Playwright (test framework)
- TypeScript (type safety)
- Other required packages

## Step 2: Verify Setup (30 seconds)

```bash
# Check TypeScript compilation
npm run type-check
```

You should see: "No errors found" ✅

## Step 3: Run Your First Test (2 minutes)

### Option A: Run Workflow 1 (Recommended)

```bash
npm run test:workflow1
```

This runs the Sign In + Get Customer workflow.

### Option B: Run All Workflows

```bash
npm run test:workflows
```

### Option C: Run with UI (Best for first-time)

```bash
npm run test:ui
```

This opens Playwright's interactive UI where you can:
- See all tests
- Run with visual feedback
- Debug step by step
- Watch API calls in real-time

## Step 4: View Results (1 minute)

After the test completes, you'll see:

```
========== Workflow 1 - Sign In and Get Customer ==========

STEP 1: Sign In to Application
[2024-03-19T10:30:45.123Z] Workflow 1 - Sign In and Get Customer - Sign In
  POST https://aca-identitybe-aue-test.ashysand-bb4e2222.australiaeast.azurecontainerapps.io/identity/auth/signin
  Status: 200 (1234ms)

Validating Sign In Response:
  ✓ Status Code: 200
  ✓ Message Type: success
  ✓ Message Code: SIGN_IN_SUCCESS
  ✓ Response has data object
  ✓ Field exists: data.accessToken
  ✓ Field exists: data.refreshToken
  ✓ data.accessToken is not empty
  ✓ Access token stored

STEP 2: Get Customer Details
[2024-03-19T10:30:46.567Z] Workflow 1 - Sign In and Get Customer - Get Customer
  GET https://aca-shopnxbe-aue-test.ashysand-bb4e2222.australiaeast.azurecontainerapps.io/api/account/GetCustomer
  Status: 200 (856ms)

Validating Get Customer Response:
  ✓ Status Code: 200
  ✓ Message Type: success
  ✓ Message Code: ACCOUNT_DETAILS_SUCCESS
  ✓ Response has data object
  ✓ Field exists: data.fullName
  ✓ Field exists: data.emailAddress
  ...

✅ Workflow 1 completed successfully!

========== Workflow 1 - Sign In and Get Customer Summary ==========
Total API Calls: 2
Successful: 2
Failed: 0
Total Duration: 2090ms
==================================================
```

### View HTML Report

```bash
npm run report
```

This opens a beautiful HTML report in your browser showing:
- Test timeline
- Pass/fail status
- Detailed logs
- Request/response data

## Step 5: Understanding the Output

### Console Logs
- Real-time feedback as tests run
- Shows each API call
- Displays all assertions
- Prints summary at the end

### API Logger (Azure)
- All requests/responses are sent to Azure API Logger
- View at: `https://apilogger-digitalhub.azurewebsites.net/`
- Centralized logging for all environments

### Playwright Report
- Beautiful HTML report
- Test execution timeline
- Screenshots on failure
- Full request/response details

## What Just Happened?

The test executed:

1. **Sign In API**
   - POST request to `/identity/auth/signin`
   - With username and password
   - Received access token
   
2. **Get Customer API**
   - GET request to `/api/account/GetCustomer`
   - Using Bearer token from step 1
   - Retrieved customer details

3. **Validations**
   - Checked status codes (200 OK)
   - Verified message types and codes
   - Validated response data structure
   - Confirmed expected field values

4. **Logging**
   - Logged to console
   - Sent to Azure API Logger
   - Generated HTML report

## Next Steps

### Create Your Second Workflow

1. **Copy the pattern** from Workflow 1:

```bash
# Create test data
# File: data/workflow2.data.ts

export const workflow2Data = {
  workflowName: 'Workflow 2 - My New Workflow',
  // ... your API data
};
```

2. **Create the test**:

```bash
# File: tests/workflows/workflow2.spec.ts

import { test } from '@playwright/test';
import { Runner } from '../../core/runner';
import { workflow2Data } from '../../data/workflow2.data';

test.describe('Workflow 2', () => {
  let runner: Runner;

  test.beforeEach(async () => {
    runner = new Runner(workflow2Data.workflowName);
    await runner.init();
  });

  test.afterEach(async () => {
    await runner.finish();
  });

  test('should complete workflow', async () => {
    // Your test steps here
    const response = await runner.post('Step 1', url, options);
    runner.assert.assertStatus(response, 200);
  });
});
```

3. **Add npm script** (optional):

```json
// In package.json scripts:
"test:workflow2": "playwright test tests/workflows/workflow2.spec.ts"
```

4. **Run it**:

```bash
npm run test:workflow2
```

## Common Commands Reference

```bash
# Run all tests
npm test

# Run only workflow tests
npm run test:workflows

# Run specific workflow
npm run test:workflow1

# Interactive UI mode (recommended for development)
npm run test:ui

# Headed mode (see browser, for API tests this won't show much)
npm run test:headed

# Debug mode (step through tests)
npm run test:debug

# View last test report
npm run report

# Type check (verify TypeScript)
npm run type-check
```

## VS Code Integration (Recommended!)

1. **Install Extension**: 
   - Open VS Code Extensions (Ctrl+Shift+X)
   - Search for "Playwright Test for VSCode"
   - Install it

2. **Run Tests from Editor**:
   - Open any `.spec.ts` file
   - See green play buttons next to tests
   - Click to run individual tests
   - View results inline

3. **Use GitHub Copilot**:
   - Already installed in your VS Code
   - Ask it to help create new workflows
   - Get suggestions for assertions
   - Generate test data

## Configuration

### Update API URLs
Edit `config/env.ts`:
```typescript
export const config = {
  identityBaseUrl: 'https://your-identity-api.com',
  shopBaseUrl: 'https://your-shop-api.com',
  apiLoggerUrl: 'https://apilogger-digitalhub.azurewebsites.net/',
  organizationToken: 'your-org-token'
};
```

### Update Test Data
Edit `data/workflow1.data.ts`:
```typescript
export const workflow1Data = {
  signIn: {
    body: {
      username: 'your-username',
      password: 'your-password',
      // ...
    }
  }
};
```

## Troubleshooting

### Tests Fail with Network Error
- Check API URLs in `config/env.ts`
- Verify you have internet connection
- Check if APIs are accessible

### TypeScript Errors
```bash
npm run type-check
```
Fix any errors reported.

### Need to Debug?
```bash
npm run test:debug -- tests/workflows/workflow1.spec.ts
```

### Can't See Logs?
- Logs print to console automatically
- Check terminal output
- Use `npm run report` for HTML view

## Architecture Overview

```
tests/workflows/workflow1.spec.ts  ← Your test
          ↓
core/runner.ts                     ← Execution engine
          ↓
core/apiClient.ts                  ← Makes HTTP calls
          ↓
core/logger.ts                     ← Logs everything
          ↓
core/assertion.ts                  ← Validates responses
```

## Need Help?

1. **Read the docs**:
   - `README.md` - Full documentation
   - `ARCHITECTURE.md` - Architecture details
   
2. **Check examples**:
   - `tests/workflows/workflow1.spec.ts` - Working example
   - `data/workflow1.data.ts` - Test data example

3. **Use debug mode**:
   ```bash
   npm run test:debug
   ```

4. **Check logs**:
   - Console output
   - Azure API Logger
   - HTML report

## Summary

✅ You've successfully:
- Installed the framework
- Run your first workflow test
- Seen the test results
- Understood the architecture

🎯 You're ready to:
- Create new workflows
- Add more test scenarios
- Integrate with your CI/CD pipeline
- Extend the framework as needed

---

**Happy Testing! 🚀**

For more details, see [README.md](README.md) and [ARCHITECTURE.md](ARCHITECTURE.md).
