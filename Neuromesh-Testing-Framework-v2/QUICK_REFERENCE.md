# 🎯 Quick Reference Guide

## Essential Commands

### Setup & Installation
```bash
npm install                    # Install dependencies
npx playwright install        # Install browsers
npm run setup                 # Interactive setup wizard
```

### Running Tests
```bash
npm test                      # Run all tests
npm run test:ui               # Run with UI mode
npm run test:headed           # Run with visible browser
npm run test:debug            # Debug mode
npm run test:validation       # Run validation tests only
npm run test:security         # Run security tests only
npm run test:performance      # Run performance tests only
```

### Reports & Dashboard
```bash
npm run report                # View HTML report
npm run dashboard             # Start dashboard (port 3000)
```

### Maintenance
```bash
npm run clean                 # Clean test artifacts
npm run lint                  # Lint code
npm run format                # Format code
npm run type-check            # TypeScript check
```

---

## Common Test Patterns

### Basic API Test
```typescript
import { test, expect } from '@playwright/test';
import { createIdentityApiContext } from '../../src/helpers/apiClient';

test('test name', async () => {
  const api = await createIdentityApiContext();
  
  const response = await api.post('/endpoint', {
    data: { key: 'value' }
  });
  
  expect(response.status()).toBe(200);
  await api.dispose();
});
```

### With Schema Validation
```typescript
import { validateSchema, COMMON_SCHEMAS } from '../../src/helpers/schemaValidator';

const body = await response.json();
const result = validateSchema(body, COMMON_SCHEMAS.signInResponse);
expect(result.isValid).toBe(true);
```

### With AI Validation
```typescript
import { validateWithAI } from '../../src/helpers/aiValidator';

const aiResult = await validateWithAI(
  logEntry,
  'Expected behavior description'
);
console.log(aiResult.analysis);
expect(aiResult.isValid).toBe(true);
```

### With Logging
```typescript
import { getSigninLog, logToApiLogger } from '../../src/helpers/logger';

const log = await getSigninLog();
await logToApiLogger(log);
```

---

## Environment Variables Quick Reference

```bash
# Required
AZURE_OPENAI_API_KEY=your_key
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
BASE_URL=https://api.yourdomain.com
IDENTITY_BASE_URL=https://identity.yourdomain.com

# Optional
TEST_TIMEOUT=30000
PARALLEL_WORKERS=4
RETRIES=2
DASHBOARD_PORT=3000
ENABLE_DASHBOARD=true
```

---

## Useful Playwright Options

```bash
# Run specific file
npx playwright test path/to/test.spec.ts

# Run tests matching pattern
npx playwright test --grep "pattern"

# Run in specific browser
npx playwright test --project=chromium

# Run with specific workers
npx playwright test --workers=4

# Show browser
npx playwright test --headed

# Debug mode
npx playwright test --debug

# Update snapshots
npx playwright test --update-snapshots
```

---

## File Locations

```
Configuration:      .env, playwright.config.ts
Tests:              tests/
Helpers:            src/helpers/
Schemas:            src/schemas/
Results:            test-results/
Reports:            playwright-report/
Dashboard:          src/dashboard/
Logs:               logs/
```

---

## Common Assertions

```typescript
// Status codes
expect(response.status()).toBe(200);
expect(response.ok()).toBe(true);

// Response body
expect(body).toHaveProperty('key');
expect(body.key).toBe('value');
expect(typeof body.key).toBe('string');

// Arrays
expect(body.items).toHaveLength(5);
expect(body.items).toContain('value');

// Numbers
expect(body.count).toBeGreaterThan(0);
expect(body.count).toBeLessThan(100);

// Strings
expect(body.message).toContain('success');
expect(body.email).toMatch(/^[\w\.-]+@[\w\.-]+\.\w+$/);

// Complex
expect(body).toMatchObject({ key: 'value' });
```

---

## Troubleshooting Quick Fixes

### Tests fail with timeout
```bash
# Increase timeout in .env
TEST_TIMEOUT=60000
```

### Browsers not installed
```bash
npx playwright install --force
```

### Dashboard shows no data
```bash
# Run tests first to generate results
npm test
npm run dashboard
```

### Port 3000 already in use
```bash
# Change port in .env
DASHBOARD_PORT=3001
```

### Azure OpenAI errors
```bash
# Verify .env settings
AZURE_OPENAI_API_KEY=...
AZURE_OPENAI_ENDPOINT=...
```

---

## Best Practices Checklist

- [ ] Use environment variables, never hardcode
- [ ] Always dispose API contexts
- [ ] Add meaningful test descriptions
- [ ] Validate both success and error cases
- [ ] Check response schemas
- [ ] Monitor response times
- [ ] Log important test data
- [ ] Use TypeScript types
- [ ] Clean up test artifacts regularly
- [ ] Keep tests independent

---

## API Helper Functions

```typescript
// Create API contexts
createApiContext()
createIdentityApiContext()
createAuthenticatedApiContext(token)
createApiLoggerContext()

// Logging
logToApiLogger(data)
getSigninLog()
getInvalidSigninLog()
getMissingFieldsLog('username' | 'password')
createLogEntry(url, method, status, options)
formatLogForConsole(log)

// Validation
validateSchema(data, schema)
validateResponseStructure(response, expected)
validateErrorResponse(response)
validateDateTime(dateString)
validateToken(token, minLength)
validateHeaders(headers, required)
validateResponseTime(time, maxTime)

// AI Validation
validateWithAI(log, expectedBehavior)
validateResponseStructure(response, schema)
detectSecurityIssues(log)
generateTestSuggestions(endpoint, method)
```

---

## Project Structure at a Glance

```
Framework
├── Configuration (env, playwright, typescript)
├── Source Code
│   ├── Helpers (API, logging, validation)
│   ├── Dashboard (server + UI)
│   └── Reporters (custom output)
├── Tests
│   ├── Validation
│   ├── Security
│   ├── Performance
│   └── Workflows
└── Scripts (setup, clean)
```

---

## Support & Resources

- **README:** Full documentation
- **ARCHITECTURE:** System design
- **Playwright Docs:** https://playwright.dev
- **Azure OpenAI:** https://learn.microsoft.com/azure/ai-services/openai/

---

**Quick Reference v2.0** | Last Updated: 2026-03-15
