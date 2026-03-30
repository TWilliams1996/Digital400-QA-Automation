# 🧪 Neuromesh Testing Framework v2.0

A modern, comprehensive API testing framework built with **Playwright** and **TypeScript**, featuring **AI-powered validation**, **interactive dashboard**, and **enterprise-grade test automation**.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)
[![Playwright](https://img.shields.io/badge/Playwright-1.58-green.svg)](https://playwright.dev/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## ✨ Key Features

### 🤖 AI-Powered Testing
- **Azure OpenAI Integration** - Intelligent response validation and analysis
- **Automated Security Scanning** - AI-driven vulnerability detection
- **Smart Test Generation** - AI suggests test scenarios based on API endpoints
- **Natural Language Assertions** - Validate behaviors using plain English

### 📊 Interactive Dashboard
- **Real-Time Results** - Beautiful web UI showing live test execution
- **Performance Metrics** - Response time tracking and analytics
- **Test History** - Track test runs over time
- **Detailed Reports** - Comprehensive HTML and JSON reports

### 🔍 Comprehensive Validation
- **JSON Schema Validation** - Automated structure validation with Ajv
- **Type Checking** - Strong type validation for all responses
- **Security Testing** - SQL injection, XSS, and authentication tests
- **Performance Testing** - Response time and load testing

### 🎯 Developer Experience
- **TypeScript** - Full type safety and IntelliSense support
- **Easy Setup** - Interactive setup wizard
- **Clear Documentation** - Comprehensive guides and examples
- **Modular Architecture** - Clean, maintainable code structure

---

## 📋 Table of Contents

- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [Project Structure](#-project-structure)
- [Running Tests](#-running-tests)
- [Dashboard](#-dashboard)
- [Configuration](#-configuration)
- [Writing Tests](#-writing-tests)
- [AI Validation](#-ai-validation)
- [Best Practices](#-best-practices)
- [Troubleshooting](#-troubleshooting)

---

## 🔧 Prerequisites

Before you begin, ensure you have:

- **Node.js** v18.0.0 or higher ([Download](https://nodejs.org/))
- **npm** v9.0.0 or higher (comes with Node.js)
- **Git** ([Download](https://git-scm.com/))
- **Azure OpenAI Account** (for AI validation features)

### System Requirements
- **OS:** Windows 10+, macOS 10.15+, or Linux
- **RAM:** 4GB minimum, 8GB recommended
- **Disk Space:** 2GB free space

---

## 🚀 Quick Start

### 1. Clone and Install

```bash
# Clone the repository
git clone <your-repo-url>
cd Neuromesh-Testing-Framework-v2

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install
```

### 2. Interactive Setup

```bash
# Run the setup wizard
npm run setup
```

The wizard will guide you through:
- Azure OpenAI configuration
- API endpoint setup
- Test credentials
- Dashboard configuration

### 3. Run Your First Test

```bash
# Run all tests
npm test

# Run with UI mode (recommended for first time)
npm run test:ui

# Generate and view HTML report
npm run report
```

### 4. Start the Dashboard

```bash
# Start the interactive dashboard
npm run dashboard

# Open http://localhost:3000 in your browser
```

---

## 📁 Project Structure

```
Neuromesh-Testing-Framework-v2/
├── src/
│   ├── config/
│   │   └── environment.ts          # Environment configuration
│   ├── helpers/
│   │   ├── apiClient.ts            # API client utilities
│   │   ├── logger.ts               # Logging helpers
│   │   ├── aiValidator.ts          # AI validation engine
│   │   └── schemaValidator.ts      # JSON schema validation
│   ├── dashboard/
│   │   ├── server.js               # Dashboard server
│   │   └── public/
│   │       └── index.html          # Dashboard UI
│   ├── reporters/
│   │   └── custom-reporter.ts      # Custom test reporter
│   ├── types/                      # TypeScript type definitions
│   ├── utils/                      # Utility functions
│   └── schemas/                    # JSON schemas
├── tests/
│   ├── validation/                 # API validation tests
│   ├── security/                   # Security tests
│   ├── performance/                # Performance tests
│   └── workflows/                  # Workflow tests
├── scripts/
│   ├── setup.js                    # Setup wizard
│   └── clean.js                    # Cleanup script
├── test-results/                   # Test execution results
├── playwright-report/              # HTML reports
├── logs/                           # Test logs
├── .env                            # Environment variables (create from .env.example)
├── .env.example                    # Environment template
├── playwright.config.ts            # Playwright configuration
├── tsconfig.json                   # TypeScript configuration
├── package.json                    # Project dependencies
└── README.md                       # This file
```

---

## 🧪 Running Tests

### Basic Commands

```bash
# Run all tests
npm test

# Run specific test suite
npm run test:validation
npm run test:security
npm run test:performance

# Run tests in UI mode (interactive)
npm run test:ui

# Run tests in headed mode (see browser)
npm run test:headed

# Debug mode (step through tests)
npm run test:debug

# Generate and view HTML report
npm run report
```

### Advanced Options

```bash
# Run specific test file
npx playwright test tests/validation/apiResponseValidation.spec.ts

# Run tests matching a pattern
npx playwright test --grep "sign-in"

# Run tests in specific browser
npx playwright test --project=chromium

# Run tests in parallel
npx playwright test --workers=4

# Run with specific timeout
npx playwright test --timeout=60000
```

---

## 📊 Dashboard

The interactive dashboard provides real-time insights into your test execution.

### Starting the Dashboard

```bash
# Start the dashboard server
npm run dashboard

# Dashboard will be available at http://localhost:3000
```

### Features

- **📈 Real-Time Stats** - See test results as they run
- **✅ Pass/Fail Tracking** - Visual indicators for test status
- **⏱️ Performance Metrics** - Response time charts and analytics
- **📋 Detailed Results** - Click through to see full test details
- **🔄 Auto-Refresh** - Updates automatically every 30 seconds

---

## ⚙️ Configuration

### Environment Variables

Create a `.env` file (use `.env.example` as template):

```env
# Azure OpenAI
AZURE_OPENAI_API_KEY=your_key_here
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4o-mini

# API Endpoints
BASE_URL=https://api.yourdomain.com
IDENTITY_BASE_URL=https://identity.yourdomain.com

# Test Configuration
TEST_TIMEOUT=30000
PARALLEL_WORKERS=4
RETRIES=2

# Test Credentials
TEST_USERNAME=your_test_user
TEST_PASSWORD=your_test_password

# Dashboard
DASHBOARD_PORT=3000
ENABLE_DASHBOARD=true
```

### Playwright Configuration

Edit `playwright.config.ts` to customize:
- Test directory
- Timeouts
- Browsers
- Reporters
- Screenshots/videos

---

## ✍️ Writing Tests

### Basic Test Structure

```typescript
import { test, expect } from '@playwright/test';
import { createIdentityApiContext } from '../../src/helpers/apiClient';

test.describe('My API Tests', () => {
  
  test('should validate successful response', async () => {
    const api = await createIdentityApiContext();
    
    const response = await api.post('/api/v1/endpoint', {
      data: { key: 'value' }
    });
    
    expect(response.status()).toBe(200);
    
    const body = await response.json();
    expect(body).toHaveProperty('data');
    
    await api.dispose();
  });
  
});
```

### Using Helpers

```typescript
import { getSigninLog } from '../../src/helpers/logger';
import { validateSchema, COMMON_SCHEMAS } from '../../src/helpers/schemaValidator';

test('should validate schema', async () => {
  const logEntry = await getSigninLog();
  
  const result = validateSchema(
    logEntry.response, 
    COMMON_SCHEMAS.signInResponse
  );
  
  expect(result.isValid).toBe(true);
});
```

---

## 🤖 AI Validation

### Basic AI Validation

```typescript
import { validateWithAI } from '../../src/helpers/aiValidator';

test('AI should validate response', async () => {
  const logEntry = await getSigninLog();
  
  const aiResult = await validateWithAI(
    logEntry,
    'Should return access token on successful authentication'
  );
  
  console.log('AI Analysis:', aiResult.analysis);
  expect(aiResult.isValid).toBe(true);
});
```

### Security Scanning

```typescript
import { detectSecurityIssues } from '../../src/helpers/aiValidator';

test('AI should detect security issues', async () => {
  const logEntry = await getSigninLog();
  const securityCheck = await detectSecurityIssues(logEntry);
  
  console.log('Security Issues:', securityCheck.issues);
  expect(securityCheck.issues.length).toBe(0);
});
```

---

## 📚 Best Practices

### 1. **Organize Tests by Feature**
```
tests/
  ├── authentication/
  ├── users/
  ├── workflows/
  └── integrations/
```

### 2. **Use Descriptive Test Names**
```typescript
test('should return 401 when credentials are invalid', async () => {
  // test code
});
```

### 3. **Clean Up Resources**
```typescript
test('my test', async () => {
  const api = await createApiContext();
  
  try {
    // test code
  } finally {
    await api.dispose(); // Always clean up
  }
});
```

### 4. **Use Environment Variables**
```typescript
// ❌ Don't hardcode
const url = 'https://api.example.com';

// ✅ Use environment config
import { ENV } from '../config/environment';
const url = ENV.BASE_URL;
```

### 5. **Validate Responses Thoroughly**
```typescript
// Check status
expect(response.status()).toBe(200);

// Check structure
expect(body).toHaveProperty('data');

// Check types
expect(typeof body.id).toBe('string');

// Validate schema
const result = validateSchema(body, schema);
expect(result.isValid).toBe(true);
```

---

## 🔧 Troubleshooting

### Tests Not Running?

1. **Check Node.js version:**
   ```bash
   node --version  # Should be v18+
   ```

2. **Reinstall browsers:**
   ```bash
   npx playwright install --force
   ```

3. **Clear test results:**
   ```bash
   npm run clean
   ```

### Azure OpenAI Not Working?

1. **Verify environment variables:**
   ```bash
   # Check .env file exists and has correct values
   cat .env
   ```

2. **Test API connection manually**

3. **Check quota limits** in Azure Portal

### Dashboard Not Loading?

1. **Check port availability:**
   ```bash
   # Make sure port 3000 is free
   ```

2. **Run tests first** to generate results:
   ```bash
   npm test
   ```

3. **Check logs** for errors:
   ```bash
   npm run dashboard
   ```

---

## 📖 Additional Resources

- [Playwright Documentation](https://playwright.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Azure OpenAI Documentation](https://learn.microsoft.com/azure/ai-services/openai/)
- [Ajv JSON Schema](https://ajv.js.org/)

---

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

---

## 📄 License

MIT License - see LICENSE file for details

---

## 👥 Support

- **Issues:** [GitHub Issues](https://github.com/your-repo/issues)
- **Documentation:** See `docs/` folder
- **Email:** support@yourdomain.com

---

**Made with ❤️ by the Neuromesh Team**
