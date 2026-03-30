# Quick Reference: Using AI Validator with Test Scenarios

## 🤖 What is AI Validator?

**Simple Explanation:**
The AI Validator uses ChatGPT (Azure OpenAI) to automatically check if your API responses look correct. Instead of writing complex validation code for every field, you ask AI to analyze the response and tell you if it's good or bad.

---

## 📝 How It Works

```typescript
// 1. You make an API call
const response = await api.post("/signin", { data: credentials })
const body = await response.json()

// 2. Send the response to AI for validation
const aiResult = await aiValidate(body)

// 3. AI tells you if it's correct
console.log(aiResult)
// Output: "The response structure is correct. It contains messageType: 'success', 
//          messageCode: 'SIGN_IN_SUCCESS', and valid accessToken and refreshToken."
```

---

## 🎯 Scenarios Created for You

### **1. Workflow Tests**
Tests your workflow APIs with different data:
- ✅ Valid data
- ❌ Missing fields
- ❌ Invalid formats
- ⚡ Performance tests

**Files:**
- `tests/workflows/workflow1.enhanced.spec.ts`
- `tests/workflows/workflow2.enhanced.spec.ts`

---

### **2. Validation Tests**
Validates API responses in detail:
- 🔍 Structure check
- 🎯 Token format validation
- ⏱️ Response time
- 🔐 Security checks

**Files:**
- `tests/validation/apiResponseValidation.spec.ts`
- `tests/validation/errorScenarios.spec.ts`

---

## 🚀 How to Run

### Run All Tests
```bash
npx playwright test
```

### Run Specific Test File
```bash
npx playwright test tests/workflows/workflow1.enhanced.spec.ts
```

### Run Single Test
```bash
npx playwright test --grep "Success: Trigger Workflow 1"
```

### Run with UI (Visual Mode)
```bash
npx playwright test --ui
```

---

## 📊 Test Categories

### **Category 1: Success Scenarios** ✅
Tests when everything works correctly
```typescript
test("Success: Valid payload", async () => {
  const response = await api.post(endpoint, { data: validPayload })
  expect(response.status()).toBe(200)
  
  const aiResult = await aiValidate(response)
  console.log(aiResult) // AI confirms it's correct
})
```

---

### **Category 2: Validation Errors** ❌
Tests when data is missing or invalid
```typescript
test("Error: Missing email", async () => {
  const invalidPayload = { ...payload }
  delete invalidPayload.email
  
  const response = await api.post(endpoint, { data: invalidPayload })
  expect([400, 422]).toContain(response.status())
})
```

---

### **Category 3: Security Tests** 🔐
Tests for SQL injection, XSS, etc.
```typescript
test("Security: SQL Injection", async () => {
  const maliciousPayload = {
    username: "admin'--",
    password: "' OR '1'='1"
  }
  
  const response = await api.post(endpoint, { data: maliciousPayload })
  expect(response.status()).not.toBe(200)
})
```

---

### **Category 4: Performance Tests** ⚡
Tests response time and load
```typescript
test("Performance: Response time", async () => {
  const startTime = Date.now()
  const response = await api.post(endpoint, { data: payload })
  const endTime = Date.now()
  
  expect(endTime - startTime).toBeLessThan(3000) // Under 3 seconds
})
```

---

## 🎓 Understanding Test Results

### ✅ Passing Test
```
✓ Success: Trigger Workflow 1 with valid payload (1.2s)
  AI Validation Result: The response is correct. All required fields present.
```

### ❌ Failing Test
```
✗ Validation: Missing required field - email (0.8s)
  Expected status [400, 422] but got 200
```

### ⚠️ Warning
```
⚠ Performance: Response time should be under 3 seconds (3.5s)
  Response took 3500ms, expected less than 3000ms
```

---

## 🔧 Using Helper Functions

### Basic Logger (Original)
```typescript
import { getSigninLog, getInvalidSigninLog } from "../../helpers/loggerHelper"

const validLog = await getSigninLog()
const invalidLog = await getInvalidSigninLog()
```

### Advanced Logger (New)
```typescript
import { 
  getMissingUsernameLog,
  getEmptyPayloadLog,
  getInvalidApiKeyLog,
  logCustomApiCall 
} from "../../helpers/advancedLoggerHelper"

// Test different scenarios
const missingUserLog = await getMissingUsernameLog()
const emptyLog = await getEmptyPayloadLog()
const invalidKeyLog = await getInvalidApiKeyLog()

// Custom API call
const customLog = await logCustomApiCall(
  "/api/custom/endpoint",
  "POST",
  { custom: "data" }
)
```

---

## 📋 Complete Example

```typescript
import { test, expect } from "@playwright/test"
import { createApiContext } from "../../helpers/apiClient"
import { aiValidate } from "../../helpers/aiValidator"
import payload from "../../data/workflow1Payload.json"
import { ENV } from "../../config/env.dev"

test("Complete workflow test with AI validation", async () => {
  // Step 1: Create API context
  const api = await createApiContext()
  
  // Step 2: Make API call
  const response = await api.post(ENV.WORKFLOW1_ENDPOINT, { data: payload })
  
  // Step 3: Basic validation
  expect(response.status()).toBe(200)
  const body = await response.json()
  
  // Step 4: Check response structure
  expect(body).toHaveProperty("executionId")
  
  // Step 5: AI validation
  const aiResult = await aiValidate(body)
  console.log("AI says:", aiResult)
  
  // Step 6: Additional checks
  expect(body.executionId).toBeTruthy()
})
```

---

## 🎯 What Each Test Checks

### Workflow1.enhanced.spec.ts
- ✅ Valid data creates workflow
- ❌ Missing email is rejected
- ❌ Invalid email format is rejected
- ❌ Missing firstName is rejected
- ❌ Invalid phone numbers are handled
- 🔐 SQL injection is blocked
- ⚡ Response time is acceptable
- 🧪 Boundary values are handled

### apiResponseValidation.spec.ts
- 🔍 Response has correct structure
- 🎯 Tokens are valid JWT format
- 🎯 Token lengths are reasonable
- ⏱️ Response time is acceptable
- 📅 Timestamp is valid ISO format
- 🔐 Passwords not exposed in logs
- 🔄 Multiple calls are consistent
- 🤖 AI confirms correctness

### errorScenarios.spec.ts
- 🔴 Missing headers are rejected
- 🔴 Empty payload is rejected
- 🔴 Missing username is rejected
- 🔐 SQL injection is blocked
- 🔐 XSS attacks are blocked
- 🔐 Invalid API key is rejected
- ⚡ Rate limiting works
- 📦 Large payloads are handled

---

## 🛠️ Customizing Tests

### Add New Scenario
```typescript
test("My custom scenario", async () => {
  // 1. Prepare your test data
  const myPayload = { /* your data */ }
  
  // 2. Make API call
  const api = await createApiContext()
  const response = await api.post("/endpoint", { data: myPayload })
  
  // 3. Validate
  expect(response.status()).toBe(200)
  const body = await response.json()
  
  // 4. Use AI to check
  const aiResult = await aiValidate(body)
  console.log(aiResult)
})
```

---

## 📞 Need Help?

### Test failing?
1. Check the console output for error details
2. Look at the API response logged
3. Verify your env.dev.ts has correct URLs

### AI validator not working?
1. Check `.env` file has Azure OpenAI credentials
2. Verify API key is valid
3. Check internet connection

### Can't understand results?
Look at `TEST_SCENARIOS_GUIDE.md` for detailed explanations

---

## ✨ Key Benefits

1. **AI Validation** 🤖 - Automatically checks responses
2. **Complete Coverage** 📊 - Tests success, errors, security
3. **Easy to Run** 🚀 - One command runs all tests
4. **Detailed Logs** 📝 - See exactly what happened
5. **Performance Checks** ⚡ - Ensures fast responses
6. **Security Tests** 🔐 - Protects against attacks

---

**Remember:** The AI validator is your smart assistant that reads API responses and tells you if they look correct!
