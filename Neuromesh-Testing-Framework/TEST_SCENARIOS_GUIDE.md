# API Test Scenarios - Complete Guide

## Overview
This document explains all test scenarios created for comprehensive API validation including workflows, authentication, and error handling.

---

## 📁 Test Files Created

### 1. **workflow1.enhanced.spec.ts**
Enhanced test scenarios for Workflow 1 API endpoint

### 2. **workflow2.enhanced.spec.ts**
Complete test scenarios for Workflow 2 API endpoint

### 3. **apiResponseValidation.spec.ts**
Comprehensive validation of API responses covering multiple aspects

### 4. **errorScenarios.spec.ts**
Edge cases, security tests, and error handling scenarios

---

## 🧪 Test Scenarios by Category

### **A. WORKFLOW 1 TESTS** (workflow1.enhanced.spec.ts)

#### ✅ Success Scenarios
1. **Valid Payload Test** - Tests successful workflow execution with complete valid data
2. **AI Validation** - Uses AI to validate response structure and content

#### ❌ Validation Errors
3. **Missing Email** - Tests API behavior when required email field is missing
4. **Invalid Email Format** - Tests email validation (invalid format)
5. **Missing FirstName** - Tests missing required field validation
6. **Invalid Phone Numbers** - Tests phone number format validation
7. **Empty String Values** - Tests empty string handling for required fields
8. **Boolean String Values** - Tests type validation (string instead of boolean)

#### 🚀 Performance & Security
9. **Response Time Test** - Validates response completes within 3 seconds
10. **Boundary Test** - Tests very long field values (500 characters)
11. **SQL Injection Test** - Security test for SQL injection attempts

---

### **B. WORKFLOW 2 TESTS** (workflow2.enhanced.spec.ts)

#### ✅ Functional Tests
1. **Valid Workflow 2 Execution** - Tests successful execution with valid payload
2. **Workflow Comparison** - Compares Workflow 1 and Workflow 2 responses
3. **Concurrent Execution** - Tests both workflows running simultaneously
4. **Idempotency Test** - Tests same payload multiple times to verify consistency

---

### **C. API RESPONSE VALIDATION** (apiResponseValidation.spec.ts)

#### 🔍 Structure & Data Validation
1. **Structure Validation** - Complete validation of response structure
2. **JWT Token Format** - Validates JWT token format using regex
3. **Field Type Validation** - Validates data types of all fields
4. **Token Length Validation** - Ensures tokens are within expected size range

#### 🤖 AI Validation
5. **AI Success Response Analysis** - AI analyzes successful login response
6. **AI Invalid Response Analysis** - AI analyzes failed login response

#### ⏱️ Performance & Timing
7. **Response Time Test** - Validates total request time under 5 seconds
8. **Timestamp Format Validation** - Validates ISO 8601 format and recency

#### 🔐 Security
9. **Password Logging Check** - Ensures passwords aren't exposed in plain text
10. **Response Headers Validation** - Validates content type headers

#### 🔄 Consistency
11. **Multiple Calls Consistency** - Ensures consistent response structure across calls
12. **Token Uniqueness** - Verifies different tokens are generated each time

---

### **D. ERROR SCENARIOS** (errorScenarios.spec.ts)

#### 🔴 Missing/Invalid Data
1. **Missing Organization-Token Header** - Tests authentication header requirement
2. **Empty Payload** - Tests API behavior with no data
3. **Missing Username** - Tests required field validation
4. **Malformed JSON** - Tests wrong content type handling

#### 🛡️ Security Tests
5. **SQL Injection - Malicious Username** - Tests SQL injection protection
6. **XSS Attack** - Tests cross-site scripting protection
7. **Invalid API Key** - Tests API key validation

#### ⚡ Edge Cases
8. **Expired Token** - Tests captcha token expiration handling
9. **Rate Limiting** - Tests multiple rapid requests (10 concurrent)
10. **Very Large Payload** - Tests payload size limits (1MB)

---

## 🎯 Validation Methods Used

### 1. **Schema Validation** (JSON Schema)
- Uses AJV library
- Validates structure against predefined schemas
- Located in: `schemas/signinResponseSchema.json`

### 2. **AI Validation** (Azure OpenAI)
- Uses GPT-4 model
- Analyzes response content and structure semantically
- Located in: `helpers/aiValidator.ts`

### 3. **Manual Assertions** (Playwright expect)
- Direct field validation
- Type checking
- Value range validation

---

## 📊 Response Structure Validated

### Successful Sign-In Response:
```json
{
  "messageDescription": "string or null",
  "messageType": "success",
  "messageCode": "SIGN_IN_SUCCESS",
  "data": {
    "accessToken": "JWT token",
    "refreshToken": "JWT token",
    "numberOfAttempts": "integer or null",
    "isCaptchaRequired": "boolean",
    "lockedEndTime": "string or null"
  }
}
```

### Error Response:
```json
{
  "messageType": "error",
  "messageCode": "ERROR_CODE",
  "messageDescription": "Error message",
  "data": null or {}
}
```

---

## 🚀 How to Run Tests

### Run All Enhanced Tests:
```bash
npx playwright test tests/workflows/workflow1.enhanced.spec.ts
npx playwright test tests/workflows/workflow2.enhanced.spec.ts
npx playwright test tests/validation/apiResponseValidation.spec.ts
npx playwright test tests/validation/errorScenarios.spec.ts
```

### Run Individual Test:
```bash
npx playwright test --grep "Success: Trigger Workflow 1 with valid payload"
```

### Run by Category:
```bash
# Run all validation tests
npx playwright test tests/validation/

# Run all workflow tests
npx playwright test tests/workflows/
```

### Run with UI Mode:
```bash
npx playwright test --ui
```

---

## 📈 Expected Results

### Success Scenarios:
- ✅ Status Code: 200
- ✅ Response contains expected fields
- ✅ Tokens are valid JWT format
- ✅ AI validation confirms correctness

### Validation Error Scenarios:
- ⚠️ Status Code: 400, 422
- ⚠️ Error message explains the issue
- ⚠️ No tokens returned

### Security Error Scenarios:
- 🔒 Status Code: 401, 403
- 🔒 Malicious input sanitized or rejected
- 🔒 XSS/SQL injection attempts blocked

### Performance Tests:
- ⏱️ Response time < 3-5 seconds
- ⏱️ Concurrent requests handled properly

---

## 🔧 Configuration

All tests use environment configuration from:
- **File**: `config/env.dev.ts`
- **Endpoints**: 
  - IDENTITY_BASE_URL
  - SIGNIN_ENDPOINT
  - WORKFLOW1_ENDPOINT
  - WORKFLOW2_ENDPOINT
  - API_LOGGER

---

## 📝 Test Data

### Valid Payloads:
- `data/signinPayload.json` - Valid sign-in credentials
- `data/workflow1Payload.json` - Workflow 1 test data
- `data/workflow2Payload.json` - Workflow 2 test data

### Generated Invalid Payloads:
- Created dynamically in tests for negative scenarios
- Modified from valid payloads with specific invalid changes

---

## 🎓 Key Features

1. **AI-Powered Validation** - Uses Azure OpenAI to validate responses intelligently
2. **Comprehensive Coverage** - Tests success, failure, security, and performance
3. **Detailed Logging** - All responses logged for debugging
4. **Schema Validation** - Automated structure validation using JSON Schema
5. **Security Testing** - SQL injection, XSS, and authentication tests
6. **Performance Metrics** - Response time and load testing
7. **Idempotency Checks** - Ensures consistent behavior
8. **Error Analysis** - AI analyzes error responses

---

## 🐛 Common Issues & Solutions

### Issue: Tests failing due to rate limiting
**Solution**: Add delays between tests or use `test.describe.serial()`

### Issue: AI validation unavailable
**Solution**: Check Azure OpenAI credentials in `.env` file

### Issue: Invalid endpoint URLs
**Solution**: Verify `env.dev.ts` has correct base URLs and endpoints

### Issue: Schema validation errors
**Solution**: Check if API response structure changed, update schemas

---

## 📞 Support

For questions or issues with these tests, check:
1. Playwright documentation: https://playwright.dev
2. Azure OpenAI documentation
3. Project README.md

---

## 🎯 Next Steps

To extend these tests:
1. Add more workflow scenarios
2. Test different user roles/permissions
3. Add load testing with multiple concurrent users
4. Integrate with CI/CD pipeline
5. Add visual regression testing for UI responses
6. Monitor and track test metrics over time

---

**Last Updated**: March 12, 2026
**Version**: 1.0
**Test Framework**: Playwright with TypeScript
