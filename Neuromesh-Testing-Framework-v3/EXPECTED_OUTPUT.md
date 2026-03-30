# Expected Test Output

This document shows what you should see when running Workflow 1 successfully.

---

## Running the Test

```bash
npm run test:workflow1
```

---

## Expected Console Output

```
> neuromesh-testing-framework@3.0.0 test:workflow1
> playwright test tests/workflows/workflow1.spec.ts


Running 1 test using 1 worker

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

Access Token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJuYW1laWQ...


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
  ✓ Field exists: data.firstName
  ✓ Field exists: data.lastName
  ✓ Field exists: data.emailAddress
  ✓ Field exists: data.accountCode
  ✓ Field exists: data.roles
  ✓ Field exists: data.permissions
  ✓ data.emailAddress = cypressautomation@nzsafety.testinator.com
  ✓ data.accountCode = WEBCARD 001
  ✓ data.isNonTradeAccount = true
  ✓ Field exists: data.roles
  ✓ data.roles contains: NON_TRADE
  ✓ data.permissions is not empty

✅ Workflow 1 completed successfully!

========== Workflow 1 - Sign In and Get Customer Summary ==========
Total API Calls: 2
Successful: 2
Failed: 0
Total Duration: 2090ms
==================================================

  1 passed (3.5s)

To open last HTML report run:

  npx playwright show-report
```

---

## What Each Section Means

### 1. Test Header
```
Running 1 test using 1 worker
```
Playwright is running your test.

### 2. Workflow Banner
```
========== Workflow 1 - Sign In and Get Customer ==========
```
Your workflow has started.

### 3. Step Execution
```
STEP 1: Sign In to Application
[timestamp] Workflow - Step Name
  METHOD URL
  Status: CODE (duration)
```
Each API call is logged with:
- Timestamp
- HTTP method and URL
- Response status and duration

### 4. Validation Results
```
Validating Sign In Response:
  ✓ Status Code: 200
  ✓ Message Type: success
  ...
```
Each assertion that passes shows a checkmark (✓).

### 5. Data Extraction
```
Access Token: eyJhbGc...
  ✓ Access token stored
```
Important data is extracted and logged.

### 6. Summary
```
========== Workflow Summary ==========
Total API Calls: 2
Successful: 2
Failed: 0
Total Duration: 2090ms
```
Overall workflow statistics.

### 7. Test Result
```
  1 passed (3.5s)
```
Final Playwright test result.

---

## If a Test Fails

### Example Failure Output

```
STEP 1: Sign In to Application
[timestamp] Workflow 1 - Sign In
  POST https://...
  Status: 401 (567ms)

Validating Sign In Response:
  ✗ Status Code: Expected 200, but got 401

Error: expect(received).toBe(expected)

Expected: 200
Received: 401

  at Assertion.assertStatus (core/assertion.ts:15:5)
  at test (tests/workflows/workflow1.spec.ts:45:17)

  1 failed
    [chromium] › tests/workflows/workflow1.spec.ts:21:3 › should sign in successfully
```

**What to check:**
1. API credentials in `data/workflow1.data.ts`
2. API endpoint URLs in `config/env.ts`
3. Network connectivity
4. API service availability

---

## Viewing HTML Report

After the test completes, view the detailed report:

```bash
npm run report
```

### Report Sections

1. **Test Timeline**: Visual timeline of test execution
2. **Test Summary**: Pass/fail statistics
3. **Test Details**: Click on each test to see:
   - Each step executed
   - Request/response details
   - Console logs
   - Assertions results
4. **Errors**: Stack traces for any failures
5. **Attachments**: Screenshots (if any failures)

---

## Azure API Logger Output

All API calls are logged to:
`https://apilogger-digitalhub.azurewebsites.net/`

### Log Entry Format

```json
{
  "timestamp": "2024-03-19T10:30:45.123Z",
  "workflow": "Workflow 1 - Sign In and Get Customer",
  "step": "Sign In",
  "method": "POST",
  "url": "https://aca-identitybe-aue-test.ashysand-bb4e2222.australiaeast.azurecontainerapps.io/identity/auth/signin",
  "requestHeaders": {
    "Content-Type": "application/json",
    "Organization-Token": "org_3f8cA2XqL7vR9TzP1eGdWbNmY6qJkUoC"
  },
  "requestBody": {
    "username": "cypressAutomation@nzsafety.testinator.com",
    "password": "***",
    "isRememberMe": true,
    "isCaptchaVerified": true,
    "RequiredApiKeyVerification": "***",
    "captchaToken": null
  },
  "responseStatus": 200,
  "responseBody": {
    "messageTitle": "You are sign-in successfully.",
    "messageDescription": null,
    "messageType": "success",
    "messageCode": "SIGN_IN_SUCCESS",
    "data": {
      "accessToken": "eyJhbGc...",
      "refreshToken": "01B2S9X...",
      "numberOfAttempts": null,
      "isCaptchaRequired": false,
      "lockedEndTime": null
    }
  },
  "duration": 1234,
  "success": true
}
```

You can query and analyze these logs in your Azure API Logger dashboard.

---

## Running in UI Mode

```bash
npm run test:ui
```

### UI Mode Features

1. **Test List**: See all available tests
2. **Watch Mode**: Tests re-run on file changes
3. **Step-by-Step**: Click through each test step
4. **Time Travel**: See request/response at each point
5. **Debug**: Inspect variables and state
6. **Network**: View all network calls
7. **Console**: See all console.log output

### UI Mode Screenshot Description

```
┌─────────────────────────────────────────────────────────┐
│ Playwright Inspector                                    │
├─────────────────────────────────────────────────────────┤
│ Tests                         │ Test Details            │
│ ├─ workflows                  │                         │
│    ├─ workflow1.spec.ts       │ ✓ should sign in       │
│       ✓ should sign in...     │   successfully         │
│                               │                         │
│ [Run All] [Run Selected]      │ Duration: 3.5s          │
│                               │                         │
│                               │ Steps:                  │
│                               │ 1. Sign In              │
│                               │ 2. Get Customer         │
│                               │                         │
│                               │ Logs:                   │
│                               │ ✓ Status 200            │
│                               │ ✓ Message success       │
│                               │ ...                     │
└─────────────────────────────────────────────────────────┘
```

---

## Debugging Output

```bash
npm run test:debug
```

Opens Playwright Inspector with:
- Pause/resume controls
- Breakpoint support
- Variable inspection
- Step-by-step execution
- Console output
- Network requests

---

## Common Output Scenarios

### ✅ All Tests Pass

```
  1 passed (3.5s)
```

**Meaning**: Everything worked correctly!

### ❌ Test Fails

```
  1 failed
    [chromium] › tests/workflows/workflow1.spec.ts:21:3 › should sign in successfully
```

**Action**: Check error message and fix the issue.

### ⏭️ Test Skipped

```
  1 skipped
```

**Meaning**: Test was marked with `.skip()`.

### ⚠️ Test Flaky

```
  1 flaky
    [chromium] › test.spec.ts:10:3 › test name
      Retry #1
```

**Meaning**: Test failed first time but passed on retry.

---

## Performance Indicators

### Good Performance
```
Total Duration: 2090ms
  Status: 200 (850ms)   ← Under 1 second is excellent
  Status: 200 (1240ms)  ← Under 2 seconds is good
```

### Slow Performance
```
Total Duration: 8500ms
  Status: 200 (4500ms)  ← Over 3 seconds may indicate issues
  Status: 200 (4000ms)
```

**Action**: If slow, check:
1. Network connectivity
2. API server performance
3. Request payload size

---

## Exit Codes

```bash
echo $?  # On Windows PowerShell: echo $LASTEXITCODE
```

- **0**: All tests passed ✅
- **1**: One or more tests failed ❌

Useful for CI/CD pipelines.

---

## Summary of What You Should See

When everything works:
1. ✅ Test starts
2. ✅ Step 1 executes (Sign In)
3. ✅ All Sign In assertions pass
4. ✅ Access token extracted
5. ✅ Step 2 executes (Get Customer)
6. ✅ All Get Customer assertions pass
7. ✅ Workflow summary printed
8. ✅ Test passes (1 passed)
9. ✅ HTML report generated
10. ✅ Logs sent to Azure API Logger

**Total time**: 3-5 seconds

---

## Next Steps After First Successful Run

1. **View the HTML report**: `npm run report`
2. **Check Azure API Logger**: Verify logs were received
3. **Try UI mode**: `npm run test:ui`
4. **Create your second workflow**: Follow the pattern from workflow1
5. **Integrate with CI/CD**: All npm scripts work in any CI environment

---

**Your framework is working if you see the output described above!** ✅
