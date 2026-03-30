# Getting Started with Neuromesh Testing Framework

Welcome! This guide will help you get up and running with the framework in under 10 minutes.

---

## 📦 Step 1: Prerequisites Check

Before starting, verify you have:

```bash
# Check Node.js version (need 18+)
node --version

# Check npm version (need 9+)
npm --version

# Check Git
git --version
```

If any are missing or outdated, install/update them first.

---

## 🚀 Step 2: Installation

```bash
# Clone the project
cd your-projects-folder

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install
```

This will take 2-3 minutes depending on your internet speed.

---

## ⚙️ Step 3: Configuration

Run the interactive setup wizard:

```bash
npm run setup
```

The wizard will ask for:

### Azure OpenAI Configuration
1. **API Key** - From Azure Portal → Your OpenAI Resource → Keys and Endpoint
2. **Endpoint** - Format: `https://YOUR-RESOURCE.openai.azure.com/`
3. **Deployment Name** - The model you deployed (e.g., `gpt-4o-mini`)

### API Endpoints
4. **Base URL** - Your main API endpoint
5. **Identity URL** - Your authentication API endpoint
6. **Logger URL** - Your logging service endpoint (optional)

### Test Credentials
7. **Test Username** - A test account username
8. **Test Password** - A test account password

### Optional
9. **Organization Token** - If your API requires it
10. **Dashboard Port** - Default: 3000

The wizard creates a `.env` file with your configuration.

---

## ✅ Step 4: Verify Setup

Run a quick test to verify everything works:

```bash
# Run tests in UI mode (opens a browser)
npm run test:ui
```

Click on a test to run it and see the results.

---

## 🎯 Step 5: Your First Test

Let's write a simple test. Create a new file:

**File:** `tests/my-first-test.spec.ts`

```typescript
import { test, expect } from '@playwright/test';
import { createIdentityApiContext } from '../src/helpers/apiClient';
import { ENV } from '../src/config/environment';

test.describe('My First Tests', () => {
  
  test('should connect to the API', async () => {
    const api = await createIdentityApiContext();
    
    // Make a request
    const response = await api.post('/api/v1/signin', {
      data: {
        username: ENV.TEST_USER.USERNAME,
        password: ENV.TEST_USER.PASSWORD,
        isRememberMe: false,
        captchaToken: 'test-token'
      }
    });
    
    // Verify response
    console.log('Status:', response.status());
    expect([200, 401]).toContain(response.status());
    
    await api.dispose();
  });
  
});
```

Run it:

```bash
npx playwright test tests/my-first-test.spec.ts
```

---

## 📊 Step 6: View Results

### Option 1: HTML Report
```bash
npm run report
```
Opens a beautiful HTML report in your browser.

### Option 2: Dashboard
```bash
# Terminal 1: Run tests
npm test

# Terminal 2: Start dashboard
npm run dashboard

# Open http://localhost:3000
```

---

## 🎓 Step 7: Learn the Patterns

### Pattern 1: Basic API Test
```typescript
test('test name', async () => {
  const api = await createApiContext();
  const response = await api.get('/endpoint');
  expect(response.status()).toBe(200);
  await api.dispose();
});
```

### Pattern 2: Schema Validation
```typescript
import { validateSchema, COMMON_SCHEMAS } from '../src/helpers/schemaValidator';

test('validate response schema', async () => {
  const api = await createIdentityApiContext();
  const response = await api.post('/endpoint', { data: {...} });
  const body = await response.json();
  
  const validation = validateSchema(body, COMMON_SCHEMAS.signInResponse);
  expect(validation.isValid).toBe(true);
  
  await api.dispose();
});
```

### Pattern 3: AI Validation
```typescript
import { validateWithAI } from '../src/helpers/aiValidator';

test('AI validates response', async () => {
  const log = await getSigninLog();
  
  const aiResult = await validateWithAI(
    log,
    'Should return access token on successful login'
  );
  
  console.log('AI says:', aiResult.analysis);
  expect(aiResult.isValid).toBe(true);
});
```

---

## 📚 Step 8: Explore Examples

The framework includes example tests:

```bash
# Validation tests
tests/validation/apiResponseValidation.spec.ts

# Security tests
tests/security/securityScenarios.spec.ts

# Performance tests
tests/performance/performanceTests.spec.ts
```

Read these files to learn more patterns.

---

## 🔍 Step 9: Customize

### Add Your API Endpoints

Edit `src/config/environment.ts` to add more endpoints:

```typescript
export const ENV = {
  BASE_URL: process.env.BASE_URL,
  USERS_API: process.env.USERS_API,  // Add your endpoints
  PRODUCTS_API: process.env.PRODUCTS_API,
  // ...
};
```

Update `.env`:
```bash
USERS_API=https://api.yourdomain.com/users
PRODUCTS_API=https://api.yourdomain.com/products
```

### Add Custom Helpers

Create `src/helpers/myHelper.ts`:

```typescript
export async function myCustomFunction() {
  // Your code
}
```

Use in tests:
```typescript
import { myCustomFunction } from '../src/helpers/myHelper';
```

---

## 🎯 Step 10: Daily Workflow

Your typical workflow:

```bash
# Morning: Pull latest changes
git pull

# Write/update tests
# Run tests
npm test

# View results
npm run report

# Commit your work
git add .
git commit -m "Added new tests"
git push
```

---

## 🆘 Common Issues

### "Cannot find module"
```bash
npm install
```

### "Browsers not found"
```bash
npx playwright install --force
```

### "Azure OpenAI error"
Check your `.env` file has correct:
- AZURE_OPENAI_API_KEY
- AZURE_OPENAI_ENDPOINT

### Tests timing out
Increase timeout in `.env`:
```bash
TEST_TIMEOUT=60000
```

---

## 📖 Next Steps

Now that you're set up:

1. **Read the [README](README.md)** for comprehensive documentation
2. **Check [ARCHITECTURE](ARCHITECTURE.md)** to understand the design
3. **Use [QUICK_REFERENCE](QUICK_REFERENCE.md)** as a cheat sheet
4. **Write your own tests** for your APIs
5. **Customize** helpers and validators

---

## 💡 Tips for Success

1. **Start small** - Write simple tests first
2. **Use patterns** - Follow the examples
3. **Validate thoroughly** - Schema + AI + Custom checks
4. **Keep tests isolated** - No dependencies between tests
5. **Clean up resources** - Always `dispose()` API contexts
6. **Use the dashboard** - Visual feedback is helpful
7. **Read errors carefully** - They usually tell you what's wrong
8. **Ask for help** - Check docs, examples, or ask your team

---

## 🎊 You're Ready!

You now have:
- ✅ A working test framework
- ✅ Your first test
- ✅ Knowledge of key patterns
- ✅ Access to examples and documentation

Happy testing! 🚀

---

**Need help?** Check the README or open an issue on GitHub.
