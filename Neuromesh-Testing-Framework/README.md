# 🧪 Neuromesh Testing Framework

A comprehensive, AI-powered API testing framework built with Playwright and TypeScript, featuring automated validation, performance testing, and real-time test result dashboards.

---

## 📋 Table of Contents

- [Features](#-features)
- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [Project Structure](#-project-structure)
- [Running Tests](#-running-tests)
- [Configuration](#-configuration)
- [Test Categories](#-test-categories)
- [Viewing Results](#-viewing-results)
- [AI Validation](#-ai-validation)
- [Contributing](#-contributing)

---

## ✨ Features

- 🤖 **AI-Powered Validation** - Uses Azure OpenAI to intelligently validate API responses
- 📊 **Interactive Dashboard** - Beautiful web UI to view test results and analytics
- 🔍 **Schema Validation** - Automated JSON schema validation with Ajv
- ⚡ **Performance Testing** - Built-in response time and load testing
- 🔐 **Security Testing** - SQL injection, XSS, and authentication tests
- 📝 **Comprehensive Logging** - Detailed API call logging with timestamps
- 🎯 **Multiple Test Scenarios** - Success, error, edge case, and performance tests
- 🌐 **Multi-Browser Support** - Test across Chrome, Firefox, and Safari
- 📈 **HTML Reports** - Auto-generated test reports with traces

---

## 🔧 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** or **yarn** - Comes with Node.js
- **Git** - [Download](https://git-scm.com/)

### Azure OpenAI Setup (Required for AI Validation)

1. Create an Azure OpenAI resource in Azure Portal
2. Deploy a model (e.g., gpt-4o-mini or gpt-4)
3. Get your API key and endpoint

---

## 🚀 Quick Start

### 1. Clone and Install

```bash
# Clone the repository
git clone <your-repo-url>
cd Neuromesh-Testing-Framework

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install
```

### 2. Configure Environment

Create a `.env` file in the root directory:

```env
# Azure OpenAI Configuration
AZURE_OPENAI_API_KEY=your_api_key_here
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
AZURE_OPENAI_API_VERSION=2024-10-01-preview
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4o-mini
```

### 3. Run Your First Test

```bash
# Run all tests
npm test

# Run specific test suite
npm run test:validation

# Run with UI mode (recommended for first time)
npm run test:ui

# Generate and view report
npm run test:report
```

---

## 📁 Project Structure

```
Neuromesh-Testing-Framework/
│
├── 📂 tests/                      # Test files
│   ├── validation/                # API validation tests
│   │   ├── apiResponseValidation.spec.ts
│   │   ├── apiLoggerValidation.spec.ts
│   │   └── errorScenarios.spec.ts
│   └── workflows/                 # Workflow tests
│       ├── signin.spec.ts
│       ├── workflow1.spec.ts
│       ├── workflow1.enhanced.spec.ts
│       ├── workflow2.spec.ts
│       └── workflow2.enhanced.spec.ts
│
├── 📂 helpers/                    # Helper utilities
│   ├── apiClient.ts               # API context creation
│   ├── payloadValidator.ts        # Schema validation
│   ├── loggerHelper.ts            # API logging
│   ├── advancedLoggerHelper.ts    # Advanced logging scenarios
│   └── aiValidator.ts             # AI-powered validation
│
├── 📂 config/                     # Configuration files
│   └── env.dev.ts                 # Environment URLs and endpoints
│
├── 📂 data/                       # Test data
│   ├── signinPayload.json
│   ├── workflow1Payload.json
│   └── workflow2Payload.json
│
├── 📂 schemas/                    # JSON schemas
│   ├── hubspotSchema.json
│   └── signinResponseSchema.json
│
├── 📂 dashboard/                  # Test Results Dashboard (NEW!)
│   ├── index.html
│   ├── styles.css
│   └── app.js
│
├── 📂 playwright-report/          # Generated test reports
├── 📂 test-results/               # Test execution results
│
├── playwright.config.ts           # Playwright configuration
├── tsconfig.json                  # TypeScript configuration
├── package.json                   # Project dependencies
├── .env                           # Environment variables (create this)
│
└── 📄 Documentation
    ├── README.md                  # This file
    ├── QUICK_REFERENCE.md         # Quick command reference
    ├── TEST_SCENARIOS_GUIDE.md    # Test scenario documentation
    └── ARCHITECTURE.md            # Architecture guide (NEW!)
```

---

## 🏃 Running Tests

### Run All Tests
```bash
npm test
```

### Run Specific Test Suites
```bash
# Validation tests only
npm run test:validation

# Workflow tests only
npm run test:workflows

# Specific test file
npx playwright test tests/validation/apiResponseValidation.spec.ts
```

### Run Tests by Pattern
```bash
# Run tests with "Success" in the name
npx playwright test --grep "Success"

# Run tests excluding "Performance"
npx playwright test --grep-invert "Performance"
```

### Debug Mode
```bash
# Run with UI mode (interactive)
npm run test:ui

# Run with debug mode
npx playwright test --debug

# Run specific browser
npx playwright test --project=chromium
```

### Generate Reports
```bash
# Run tests and show report
npm run test:report

# Just show existing report
npx playwright show-report
```

---

## ⚙️ Configuration

### Environment Configuration (`config/env.dev.ts`)

```typescript
export const ENV = {
  BASE_URL: "https://your-api-base-url.com",
  IDENTITY_BASE_URL: "https://your-identity-service.com",
  SIGNIN_ENDPOINT: "/identity/auth/signin",
  WORKFLOW1_ENDPOINT: "/api/workflows/xxx/trigger",
  WORKFLOW2_ENDPOINT: "/api/workflows/yyy/trigger",
  API_LOGGER: "https://your-logger-service.com"
}
```

### Playwright Configuration (`playwright.config.ts`)

- **Parallel Execution**: Tests run in parallel by default
- **Retries**: Configured for CI environments
- **Browsers**: Chrome, Firefox, Safari
- **Reports**: HTML reporter with traces
- **Timeouts**: Configurable per test

---

## 🎯 Test Categories

### 1. ✅ Validation Tests
Tests for API response validation and structure:
- Schema validation
- Data type validation
- Token format verification
- Response time checks
- Header validation

**Location**: `tests/validation/`

### 2. 🔄 Workflow Tests
End-to-end workflow testing:
- Sign-in workflows
- Workflow trigger tests
- Data flow validation
- Enhanced scenarios with AI

**Location**: `tests/workflows/`

### 3. ❌ Error Scenario Tests
Negative testing and edge cases:
- Missing required fields
- Invalid data formats
- Security attacks (SQL injection, XSS)
- Expired tokens
- Large payloads

**Location**: `tests/validation/errorScenarios.spec.ts`

### 4. ⚡ Performance Tests
Response time and load testing:
- Response time validation
- Concurrent request handling
- Timeout scenarios

---

## 📊 Viewing Results

### 1. Playwright HTML Report (Built-in)
```bash
npx playwright show-report
```
- View detailed test results
- See traces and screenshots
- Filter by status
- View test timing

### 2. Dashboard UI (NEW!)
```bash
# Open the dashboard
npm run dashboard
```
- Interactive test results
- Charts and analytics
- Historical trends
- Export capabilities

### 3. Console Output
- Real-time test execution status
- AI validation results
- Performance metrics
- Error details

---

## 🤖 AI Validation

### How It Works

The AI validator uses Azure OpenAI to intelligently analyze API responses:

```typescript
import { aiValidate } from './helpers/aiValidator'

// In your test
const response = await api.post('/signin', { data: credentials })
const body = await response.json()

// AI analyzes the response
const aiResult = await aiValidate(body)
console.log(aiResult)
```

### What AI Checks

- ✅ Response structure correctness
- ✅ Data type validation
- ✅ Required field presence
- ✅ Token format validation
- ✅ Error message relevance
- ✅ Security concerns

### Example Output

```
AI Validation Result:
"The response structure is correct. It contains:
- messageType: 'success'
- messageCode: 'SIGN_IN_SUCCESS'
- Valid accessToken and refreshToken in JWT format
- All required fields are present
- No security concerns detected"
```

---

## 🔐 Security Testing

Included security tests:
- SQL Injection attempts
- Cross-Site Scripting (XSS)
- Authentication bypass
- Token manipulation
- Header injection
- Payload tampering

---

## 📈 Best Practices

1. **Always run tests locally before committing**
   ```bash
   npm test
   ```

2. **Use descriptive test names**
   ```typescript
   test("Success: Sign in with valid credentials", async () => {
     // test code
   })
   ```

3. **Keep test data separate**
   - Store in `data/` folder
   - Use JSON files
   - Don't hardcode in tests

4. **Use helpers for repetitive tasks**
   - API client helpers
   - Validation helpers
   - Logger helpers

5. **Check test results in dashboard**
   - Review failures
   - Analyze trends
   - Export reports

---

## 🐛 Troubleshooting

### Tests Failing?

1. **Check environment variables**
   ```bash
   # Verify .env file exists with correct values
   cat .env
   ```

2. **Verify API endpoints are accessible**
   ```bash
   curl https://your-api-endpoint.com/health
   ```

3. **Clear test cache**
   ```bash
   rm -rf test-results/
   rm -rf playwright-report/
   npm test
   ```

4. **Update Playwright browsers**
   ```bash
   npx playwright install
   ```

### AI Validation Not Working?

1. Check Azure OpenAI credentials in `.env`
2. Verify deployment name matches your Azure setup
3. Check API quota limits
4. Review console for error messages

---

## 🤝 Contributing

1. Create a feature branch
2. Write tests for new features
3. Ensure all tests pass
4. Submit a pull request

---

## 📚 Additional Resources

- [Playwright Documentation](https://playwright.dev/)
- [Azure OpenAI Documentation](https://learn.microsoft.com/azure/ai-services/openai/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Ajv JSON Schema Validator](https://ajv.js.org/)

---

## 📝 License

This project is licensed under the ISC License.

---

## 👥 Support

For questions and support:
- Check the `QUICK_REFERENCE.md` for common commands
- Review `TEST_SCENARIOS_GUIDE.md` for test examples
- Read `ARCHITECTURE.md` for technical details

---

**Happy Testing! 🎉**
