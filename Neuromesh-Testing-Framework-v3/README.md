# Neuromesh API Testing Framework

A simple, maintainable API testing framework built with **Playwright** and **TypeScript** for workflow-based API testing with integrated logging to Azure API Logger.

## 🏗️ Architecture

```
Workflow (Test Case)
   ↓
Test Script (Playwright)
   ↓
Runner (Execution Engine)
   ↓
API Logger (Proxy Logging)
   ↓
Assertions + Validation
```

## 📁 Project Structure

```
neuromesh-api-framework/
│
├── tests/
│   └── workflows/
│       └── workflow1.spec.ts          # Test scripts
│
├── core/
│   ├── runner.ts                      # Execution engine
│   ├── apiClient.ts                   # HTTP client
│   ├── logger.ts                      # API logger integration
│   └── assertion.ts                   # Assertion utilities
│
├── config/
│   └── env.ts                         # Environment configuration
│
├── data/
│   └── workflow1.data.ts              # Test data
│
├── playwright.config.ts               # Playwright config
├── package.json
└── tsconfig.json
```

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- VS Code (recommended)
- Azure API Logger access

### Installation

1. Install dependencies:
```bash
npm install
```

2. Verify TypeScript compilation:
```bash
npm run type-check
```

## 🧪 Running Tests

### Run all workflows
```bash
npm test
```

### Run all workflow tests
```bash
npm run test:workflows
```

### Run specific workflow
```bash
npm run test:workflow1
```

### Run with UI mode (recommended for debugging)
```bash
npm run test:ui
```

### Run in headed mode (see browser)
```bash
npm run test:headed
```

### Debug mode
```bash
npm run test:debug
```

### View test report
```bash
npm run report
```

## 📝 Workflow 1: Sign In and Get Customer

**Steps:**
1. Sign in to the application
2. Extract access token from response
3. Get customer details using bearer token
4. Validate all responses

**APIs Used:**
- **Sign In API**: `POST /identity/auth/signin`
- **Get Customer API**: `GET /api/account/GetCustomer`

## 🔧 Creating New Workflows

### Step 1: Create Test Data File

Create `data/workflow2.data.ts`:

```typescript
import { config } from '../config/env';

export const workflow2Data = {
  workflowName: 'Workflow 2 - Your Workflow Name',
  
  // Define your API endpoints and data
  apiCall1: {
    url: `${config.shopBaseUrl}/your/endpoint`,
    headers: {
      'Content-Type': 'application/json'
    },
    body: {
      // your request body
    },
    expectedResponse: {
      messageType: 'success',
      messageCode: 'YOUR_CODE'
    }
  }
};
```

### Step 2: Create Test Script

Create `tests/workflows/workflow2.spec.ts`:

```typescript
import { test } from '@playwright/test';
import { Runner } from '../../core/runner';
import { workflow2Data } from '../../data/workflow2.data';

test.describe('Workflow 2 - Your Workflow Name', () => {
  let runner: Runner;

  test.beforeEach(async () => {
    runner = new Runner(workflow2Data.workflowName);
    await runner.init();
  });

  test.afterEach(async () => {
    await runner.finish();
  });

  test('should complete workflow successfully', async () => {
    console.log(`\n========== ${workflow2Data.workflowName} ==========\n`);

    // Step 1: Your first API call
    const response = await runner.post(
      'Step Description',
      workflow2Data.apiCall1.url,
      {
        headers: workflow2Data.apiCall1.headers,
        body: workflow2Data.apiCall1.body
      }
    );

    // Validate response
    runner.assert.assertStatus(response, 200);
    runner.assert.assertMessageType(response, 'success');
    // Add more assertions...

    console.log('\n✅ Workflow completed successfully!\n');
  });
});
```

### Step 3: Add npm Script

Add to `package.json` scripts:
```json
"test:workflow2": "playwright test tests/workflows/workflow2.spec.ts"
```

### Step 4: Run Your Workflow
```bash
npm run test:workflow2
```

## 🔍 Available Assertions

The `Runner.assert` provides various assertion methods:

```typescript
// Status code
runner.assert.assertStatus(response, 200);

// Message type and code
runner.assert.assertMessageType(response, 'success');
runner.assert.assertMessageCode(response, 'SIGN_IN_SUCCESS');

// Data existence
runner.assert.assertHasData(response);
runner.assert.assertFieldExists(response, 'data.accessToken');

// Field values
runner.assert.assertFieldEquals(response, 'data.emailAddress', 'expected@email.com');
runner.assert.assertFieldContains(response, 'data.roles', 'NON_TRADE');

// Empty checks
runner.assert.assertNotEmpty(response, 'data.permissions');

// Array length
runner.assert.assertArrayLength(response, 'data.roles', 1);

// Response time
runner.assert.assertResponseTime(response, 3000); // max 3 seconds

// Custom assertion
runner.assert.assertCustom(response, (body) => body.data.isActive === true, 'User should be active');
```

## 🔐 Using Authentication

### Store Access Token
```typescript
const accessToken = signInResponse.body.data.accessToken;
runner.setAccessToken(accessToken);
```

### Use Bearer Token in Subsequent Requests
```typescript
const response = await runner.get(
  'Get Customer',
  url,
  {
    headers: {
      'Content-Type': 'application/json',
      ...runner.getBearerHeader()  // Adds "Authorization: Bearer {token}"
    }
  }
);
```

## 📊 API Logger Integration

All API requests and responses are automatically logged to:
- **Azure API Logger**: `https://apilogger-digitalhub.azurewebsites.net/`
- **Console**: Real-time output during test execution

Each log entry includes:
- Timestamp
- Workflow name
- Step description
- HTTP method and URL
- Request headers and body
- Response status and body
- Duration in milliseconds
- Success/failure status

## 🏃 Runner Methods

### HTTP Methods
```typescript
// GET request
await runner.get('Step Name', url, { headers, params });

// POST request
await runner.post('Step Name', url, { headers, body });

// PUT request
await runner.put('Step Name', url, { headers, body });

// DELETE request
await runner.delete('Step Name', url, { headers });
```

### Token Management
```typescript
runner.setAccessToken(token);
const token = runner.getAccessToken();
const headers = runner.getBearerHeader();
```

## 📋 Configuration

Edit `config/env.ts` to update:
- API base URLs
- API Logger URL
- Organization tokens
- Timeouts

```typescript
export const config = {
  identityBaseUrl: 'https://your-identity-api.com',
  shopBaseUrl: 'https://your-shop-api.com',
  apiLoggerUrl: 'https://apilogger-digitalhub.azurewebsites.net/',
  organizationToken: 'your-org-token',
  defaultTimeout: 30000
};
```

## 🎯 Best Practices

1. **One workflow per file**: Keep each workflow in its own `.spec.ts` file
2. **Separate data from tests**: Use `data/*.data.ts` files for all test data
3. **Clear step names**: Use descriptive names in `runner.get/post()` calls
4. **Meaningful assertions**: Add assertions that verify actual business logic
5. **Reuse tokens**: Store authentication tokens in the runner for reuse
6. **Log everything**: The framework logs automatically, but add console.log for important steps

## 🔄 Workflow Execution Flow

```
1. Initialize Runner → Creates API client and logger
2. Execute API Call → Logs request/response automatically
3. Validate Response → Use assertions to verify
4. Extract Data → Store tokens or data for next steps
5. Repeat Steps 2-4 → Complete all workflow steps
6. Finish → Print summary and cleanup
```

## 📈 Test Reports

After running tests, view the HTML report:
```bash
npm run report
```

Reports include:
- Test execution timeline
- Pass/fail status
- Detailed logs for each step
- Screenshots (if failures occur)
- API request/response details

## 🛠️ VS Code Integration

### Recommended Extensions
- **Playwright Test for VSCode**: Run and debug tests from the editor
- **GitHub Copilot**: AI-powered code assistance

### Run from VS Code
1. Open the test file
2. Click the green play button next to the test
3. View results in the Test Explorer

## 🐛 Debugging

### Debug a specific test
```bash
npm run test:debug -- tests/workflows/workflow1.spec.ts
```

### Add breakpoints in VS Code
1. Set breakpoints in your test code
2. Press F5 or use "Debug Test" from Test Explorer
3. Step through code execution

## 🌐 Future Extensions

The framework is designed for easy extension:

- **Hubspot Integration**: Add Hubspot API calls in new workflow files
- **Slack Integration**: Add Slack API calls similarly
- **Database Validation**: Add database clients in `core/`
- **Custom Validators**: Extend `Assertion` class with new methods

## 📞 Support

For issues or questions:
1. Check the test logs in console output
2. Review the API Logger for request/response details
3. Use `--debug` mode to step through tests
4. Check Playwright documentation: https://playwright.dev

## 📄 License

MIT
