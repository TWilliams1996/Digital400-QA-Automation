# 🏗️ Architecture Documentation

## Table of Contents
- [Overview](#overview)
- [System Architecture](#system-architecture)
- [Component Details](#component-details)
- [Data Flow](#data-flow)
- [Technology Stack](#technology-stack)
- [Design Patterns](#design-patterns)
- [Extending the Framework](#extending-the-framework)

---

## Overview

The Neuromesh Testing Framework is built as a modular, extensible API testing solution that combines traditional schema validation with AI-powered intelligent validation.

### Core Principles

1. **Modularity**: Each component has a single responsibility
2. **Reusability**: Helpers can be used across multiple test files
3. **Extensibility**: Easy to add new test scenarios and validators
4. **Clarity**: Clear code organization and comprehensive documentation
5. **AI-Enhanced**: Leverages AI for intelligent response analysis

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Test Execution Layer                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Validation  │  │  Workflows   │  │   Error      │      │
│  │    Tests     │  │    Tests     │  │  Scenarios   │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
└─────────┼──────────────────┼──────────────────┼──────────────┘
          │                  │                  │
          │                  ▼                  │
          │      ┌────────────────────┐        │
          │      │   Helper Layer     │        │
          │      │                    │        │
          └─────►│  - apiClient       │◄───────┘
                 │  - payloadValidator│
                 │  - loggerHelper    │
                 │  - aiValidator     │
                 └─────────┬──────────┘
                           │
          ┌────────────────┼────────────────┐
          │                │                │
          ▼                ▼                ▼
┌─────────────────┐ ┌──────────┐  ┌─────────────────┐
│  Configuration  │ │  Schemas │  │   Test Data     │
│                 │ │          │  │                 │
│  - env.dev.ts   │ │  - JSON  │  │  - Payloads     │
│  - .env         │ │  schemas │  │  - Fixtures     │
└─────────────────┘ └──────────┘  └─────────────────┘
          │                                  │
          └──────────────┬───────────────────┘
                         ▼
              ┌──────────────────────┐
              │   External Services  │
              │                      │
              │  - Target APIs       │
              │  - Azure OpenAI      │
              │  - Logger Service    │
              └──────────────────────┘
```

---

## Component Details

### 1. Test Execution Layer

#### Validation Tests (`tests/validation/`)
- **Purpose**: Validate API responses against expected schemas and behaviors
- **Key Files**:
  - `apiResponseValidation.spec.ts` - General API response validation
  - `apiLoggerValidation.spec.ts` - Logger functionality validation
  - `errorScenarios.spec.ts` - Error handling and edge cases

#### Workflow Tests (`tests/workflows/`)
- **Purpose**: End-to-end workflow testing
- **Key Files**:
  - `signin.spec.ts` - Authentication flow
  - `workflow1.spec.ts` / `workflow1.enhanced.spec.ts` - Workflow 1 scenarios
  - `workflow2.spec.ts` / `workflow2.enhanced.spec.ts` - Workflow 2 scenarios

### 2. Helper Layer

#### API Client (`helpers/apiClient.ts`)
```typescript
// Purpose: Creates configured API contexts
// Functions:
// - createApiContext(): Base API context
// - createIdentityApiContext(): Identity service context
// - createAuthenticatedApiContext(token): Authenticated context
```

**Responsibilities**:
- Configure base URLs
- Set default headers
- Manage authentication tokens
- Provide reusable API clients

#### Payload Validator (`helpers/payloadValidator.ts`)
```typescript
// Purpose: JSON schema validation using Ajv
// Functions:
// - validatePayload(payload): Validate against hubspot schema
// - validateSigninResponse(payload): Validate signin response
```

**Responsibilities**:
- Load JSON schemas
- Validate data structures
- Provide clear error messages
- Ensure type safety

#### Logger Helper (`helpers/loggerHelper.ts`)
```typescript
// Purpose: API call logging
// Functions:
// - logToApiLogger(logData): Send logs to dashboard
// - getSigninLog(): Perform and log signin
// - getInvalidSigninLog(): Log failed signin
```

**Responsibilities**:
- Log API requests/responses
- Send logs to external service
- Capture timestamps and metrics
- Support test analysis

#### Advanced Logger Helper (`helpers/advancedLoggerHelper.ts`)
```typescript
// Purpose: Complex logging scenarios
// Functions:
// - getSigninLog(): Success scenario
// - getInvalidSigninLog(): Error scenario
// - getMissingUsernameLog(): Missing field scenario
```

**Responsibilities**:
- Handle multiple test scenarios
- Capture detailed metrics
- Support performance testing
- Enhanced error scenarios

#### AI Validator (`helpers/aiValidator.ts`)
```typescript
// Purpose: AI-powered response validation
// Functions:
// - aiValidate(payload): Use OpenAI to validate responses
```

**Responsibilities**:
- Connect to Azure OpenAI
- Send prompts for validation
- Parse AI responses
- Provide intelligent insights

### 3. Configuration Layer

#### Environment Configuration (`config/env.dev.ts`)
```typescript
export const ENV = {
  BASE_URL: string,
  IDENTITY_BASE_URL: string,
  SIGNIN_ENDPOINT: string,
  WORKFLOW1_ENDPOINT: string,
  WORKFLOW2_ENDPOINT: string,
  API_LOGGER: string
}
```

**Purpose**: Centralized environment configuration

#### Playwright Configuration (`playwright.config.ts`)
- Test directory configuration
- Browser settings
- Parallel execution
- Retry logic
- Reporter configuration

### 4. Data Layer

#### Test Data (`data/`)
- `signinPayload.json` - Sign-in credentials
- `workflow1Payload.json` - Workflow 1 test data
- `workflow2Payload.json` - Workflow 2 test data

#### Schemas (`schemas/`)
- `hubspotSchema.json` - Workflow response schema
- `signinResponseSchema.json` - Authentication response schema

---

## Data Flow

### Test Execution Flow

```
1. Test Starts
   ↓
2. Load Configuration (env.dev.ts, .env)
   ↓
3. Create API Context (apiClient.ts)
   ↓
4. Load Test Data (data/*.json)
   ↓
5. Execute API Call
   ↓
6. Capture Response + Metrics
   ↓
7. Parallel Validation:
   ├─→ Schema Validation (payloadValidator.ts)
   ├─→ AI Validation (aiValidator.ts)
   └─→ Custom Assertions (test file)
   ↓
8. Log Results (loggerHelper.ts)
   ↓
9. Generate Report (Playwright Reporter)
   ↓
10. Display in Dashboard
```

### AI Validation Flow

```
1. API Response Received
   ↓
2. Format Response for AI
   ↓
3. Create System Prompt
   │  "You are an API QA validation AI..."
   ↓
4. Create User Prompt
   │  "Validate this response: {...}"
   ↓
5. Send to Azure OpenAI
   ↓
6. Receive AI Analysis
   ↓
7. Parse AI Response
   ↓
8. Return Validation Result
   ↓
9. Log in Test Output
```

---

## Technology Stack

### Core Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | v18+ | Runtime environment |
| **TypeScript** | Latest | Type-safe development |
| **Playwright** | v1.58+ | Test automation |
| **Ajv** | v8.18+ | JSON schema validation |
| **Azure OpenAI** | Latest | AI-powered validation |
| **dotenv** | v17.3+ | Environment management |

### Development Tools

- **ESLint** - Code linting
- **Prettier** - Code formatting
- **VS Code** - Recommended IDE

---

## Design Patterns

### 1. Factory Pattern
```typescript
// Used in apiClient.ts
export async function createApiContext() {
  return await request.newContext({
    baseURL: ENV.BASE_URL,
    extraHTTPHeaders: { "Content-Type": "application/json" }
  })
}
```

### 2. Helper/Utility Pattern
```typescript
// Reusable validation functions
export function validatePayload(payload: any) {
  const validate = ajv.compile(schema)
  const valid = validate(payload)
  if (!valid) {
    throw new Error(JSON.stringify(validate.errors))
  }
  return true
}
```

### 3. Strategy Pattern
```typescript
// Different validation strategies
// - Schema validation (Ajv)
// - AI validation (OpenAI)
// - Custom validation (assertions)
```

### 4. Builder Pattern
```typescript
// Building complex test scenarios
const logEntry = {
  url: `${ENV.IDENTITY_BASE_URL}${ENV.SIGNIN_ENDPOINT}`,
  method: "POST",
  status: response.status(),
  requestBody: payload,
  response: body,
  timestamp: new Date().toISOString(),
  responseTime: endTime - startTime
}
```

---

## Extending the Framework

### Adding a New Test Suite

1. **Create Test File**
```typescript
// tests/newFeature/feature.spec.ts
import { test, expect } from "@playwright/test"
import { createApiContext } from "../../helpers/apiClient"

test.describe("New Feature Tests", () => {
  test("Should test new feature", async () => {
    const api = await createApiContext()
    const response = await api.post("/new-endpoint", { 
      data: { /* test data */ } 
    })
    expect(response.status()).toBe(200)
  })
})
```

2. **Update Configuration**
```typescript
// config/env.dev.ts
export const ENV = {
  // ... existing config
  NEW_FEATURE_ENDPOINT: "/api/new-feature"
}
```

3. **Create Test Data**
```json
// data/newFeaturePayload.json
{
  "field1": "value1",
  "field2": "value2"
}
```

### Adding a New Validator

```typescript
// helpers/customValidator.ts
export function validateCustomResponse(response: any) {
  // Your validation logic
  if (!response.customField) {
    throw new Error("Missing custom field")
  }
  return true
}
```

### Adding a New Schema

```json
// schemas/newFeatureSchema.json
{
  "type": "object",
  "properties": {
    "id": { "type": "string" },
    "name": { "type": "string" }
  },
  "required": ["id", "name"]
}
```

### Adding New Dashboard Widgets

```javascript
// dashboard/app.js
function addNewWidget(data) {
  // Create widget element
  const widget = document.createElement('div')
  widget.className = 'widget'
  widget.innerHTML = `
    <h3>New Metric</h3>
    <div class="value">${data.value}</div>
  `
  document.querySelector('.dashboard').appendChild(widget)
}
```

---

## Performance Considerations

### Test Parallelization
- Tests run in parallel by default
- Configure workers in `playwright.config.ts`
- Use `fullyParallel: true` for faster execution

### API Rate Limiting
- Implement delays if needed
- Use retry logic for rate-limited endpoints
- Configure in test setup

### Resource Management
- Clean up API contexts after tests
- Close connections properly
- Manage memory usage

---

## Security Considerations

### Credential Management
- Keep `.env` out of version control
- Use environment variables
- Rotate credentials regularly

### Test Data Security
- Don't commit sensitive data
- Use mock data where possible
- Sanitize logs before sharing

### API Security Testing
- Test authentication thoroughly
- Validate authorization
- Check for injection vulnerabilities
- Test token expiration

---

## Monitoring and Observability

### Test Metrics
- Execution time
- Pass/fail rates
- API response times
- Error rates

### Logging
- API request/response logs
- AI validation results
- Performance metrics
- Error stack traces

### Reporting
- Playwright HTML reports
- Custom dashboard
- CI/CD integration
- Historical trends

---

## Future Enhancements

### Planned Features
- [ ] Real-time test execution dashboard
- [ ] Advanced AI analysis with GPT-4
- [ ] Performance regression detection
- [ ] Multi-environment support
- [ ] Visual regression testing
- [ ] Integration with CI/CD pipelines
- [ ] Custom reporter plugins
- [ ] Test data generation with AI
- [ ] Automated test maintenance

### Scalability
- Distributed test execution
- Cloud-based test execution
- Load testing integration
- Docker containerization

---

## Troubleshooting Guide

### Common Issues

1. **Tests timeout**
   - Increase timeout in config
   - Check API availability
   - Review network connectivity

2. **Schema validation fails**
   - Verify schema is up to date
   - Check API response format
   - Review error messages

3. **AI validation errors**
   - Check Azure OpenAI quota
   - Verify API keys
   - Review deployment name

---

## Contributing Guidelines

### Code Style
- Use TypeScript strict mode
- Follow existing patterns
- Add JSDoc comments
- Keep functions small and focused

### Testing
- Write tests for new features
- Ensure existing tests pass
- Add documentation
- Update README

### Pull Requests
- Clear description
- Link to issues
- Include test results
- Update documentation

---

**For questions or contributions, please refer to the main README.md**
