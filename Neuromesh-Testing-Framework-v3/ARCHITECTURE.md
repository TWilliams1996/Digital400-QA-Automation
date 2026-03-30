# Framework Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    Neuromesh Testing Framework                   │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────┐
│ Workflow         │  Test Case Definition (tests/workflows/*.spec.ts)
│ (Test Case)      │  - Describes test scenario
└────────┬─────────┘  - Uses Runner to execute
         │
         ▼
┌──────────────────┐
│ Test Script      │  Playwright Test (*.spec.ts)
│ (Playwright)     │  - Playwright test wrapper
└────────┬─────────┘  - Lifecycle management (beforeEach/afterEach)
         │
         ▼
┌──────────────────┐
│ Runner           │  Execution Engine (core/runner.ts)
│ (Execution       │  - Orchestrates API calls
│  Engine)         │  - Manages authentication tokens
└────────┬─────────┘  - Coordinates logging and assertions
         │
         ├──────────────────────────────────────┐
         ▼                                       ▼
┌──────────────────┐                 ┌──────────────────┐
│ API Client       │                 │ Logger           │
│ (core/           │                 │ (core/logger.ts) │
│  apiClient.ts)   │                 │                  │
│                  │                 │ - Console logs   │
│ - GET/POST/PUT   │                 │ - API Logger     │
│ - DELETE         │                 │   integration    │
│ - Request/       │                 │                  │
│   Response       │                 │                  │
└────────┬─────────┘                 └──────────┬───────┘
         │                                       │
         ▼                                       ▼
┌──────────────────┐                 ┌──────────────────┐
│ API Logger       │◄────────────────┤ Azure API        │
│ (Proxy Logging)  │  HTTP POST      │ Logger Service   │
│                  │                 │                  │
│ - Logs all       │                 │ https://api      │
│   requests       │                 │ logger-digital   │
│ - Logs all       │                 │ hub.azure        │
│   responses      │                 │ websites.net/    │
└──────────────────┘                 └──────────────────┘
         │
         ▼
┌──────────────────┐
│ Assertions +     │  Validation Layer (core/assertion.ts)
│ Validation       │  - Status code checks
│                  │  - Response structure validation
│                  │  - Business logic assertions
└──────────────────┘  - Custom validations
```

## Component Details

### 1. Test Script Layer
**Location**: `tests/workflows/*.spec.ts`

**Responsibilities**:
- Define test scenarios
- Initialize Runner
- Execute workflow steps  - Clean up resources

**Example**:
```typescript
test('workflow name', async () => {
  const response = await runner.post('Step 1', url, options);
  runner.assert.assertStatus(response, 200);
});
```

### 2. Runner (Execution Engine)
**Location**: `core/runner.ts`

**Responsibilities**:
- Orchestrate API calls
- Manage authentication tokens
- Coordinate logging
- Provide assertion interface
- Lifecycle management

**Key Methods**:
```typescript
- init(): Initialize API client and logger
- get/post/put/delete(): HTTP methods - setAccessToken(): Store auth token
- getBearerHeader(): Get auth header - finish(): Cleanup and print summary
```

### 3. API Client
**Location**: `core/apiClient.ts`

**Responsibilities**:
- Make HTTP requests (GET, POST, PUT, DELETE)
- Handle request/response
- Measure response time
- Error handling

**Features**:
- Built on Playwright's request context
- Automatic JSON parsing
- Duration tracking
- HTTPS error ignoring

### 4. Logger
**Location**: `core/logger.ts`

**Responsibilities**:
- Log all API calls
- Send logs to Azure API Logger
- Console output for debugging
- Generate test summaries

**Log Format**:
```typescript
{
  timestamp: ISO8601,
  workflow: string,
  step: string,
  method: HTTP_METHOD,
  url: string,
  requestHeaders: object,
  requestBody: object,
  responseStatus: number,
  responseBody: object,
  duration: milliseconds,
  success: boolean
}
```

### 5. Assertion Layer
**Location**: `core/assertion.ts`

**Responsibilities**:
- Validate API responses
- Check status codes
- Verify response structure
- Validate business logic
- Custom assertions

**Assertion Types**:
- Status: `assertStatus(response, 200)`
- Fields: `assertFieldExists(), assertFieldEquals()`
- Messages: `assertMessageType(), assertMessageCode()`
- Data: `assertHasData(), assertNotEmpty()`
- Arrays: `assertArrayLength(), assertFieldContains()`
- Performance: `assertResponseTime()`
- Custom: `assertCustom(callback, message)`

### 6. Configuration
**Location**: `config/env.ts`

**Contains**:
- API base URLs
- Authentication tokens
- API Logger URL
- Timeout settings
- Environment variables

### 7. Test Data
**Location**: `data/*.data.ts`

**Contains**:
- API endpoints
- Request payloads  - Expected responses
- Test credentials- Validation rules

## Data Flow

```
1. Test Starts
   ↓
2. Runner.init() → Creates ApiClient and Logger
   ↓
3. runner.post/get() → ApiClient makes HTTP request
   ↓
4. Response received → Calculate duration
   ↓
5. Logger.logApiCall() → Log to console and Azure API Logger
   ↓
6. Assertions run → Validate response
   ↓
7. Next step or finish
   ↓
8. runner.finish() → Print summary and cleanup
```

## Test Execution Lifecycle

```
┌─────────────────────────────────────────────────────────────┐
│ 1. test.beforeEach()                                        │
│    - Create new Runner instance                             │
│    - Initialize API client and logger                       │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. test() - Workflow Steps                                  │
│    For each step:                                           │
│      a. Execute API call via Runner                         │
│      b. Log request/response automatically                  │
│      c. Run assertions to validate                          │
│      d. Extract data (tokens, IDs, etc.)                    │
│      e. Use data in next steps                              │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. test.afterEach()                                         │
│    - Print test summary                                     │
│    - Dispose API client                                     │
│    - Clean up resources                                     │
└─────────────────────────────────────────────────────────────┘
```

## Workflow Pattern

Every workflow follows this pattern:

```typescript
// 1. Setup
test.beforeEach(async () => {
  runner = new Runner('Workflow Name');
  await runner.init();
});

// 2. Execute workflow
test('test name', async () => {
  // Step 1: API call
  const response1 = await runner.post('Step 1', url1, options1);
  runner.assert.assertStatus(response1, 200);
  
  // Step 2: Extract data
  const token = response1.body.data.accessToken;
  runner.setAccessToken(token);
  
  // Step 3: Use extracted data
  const response2 = await runner.get('Step 2', url2, {
    headers: runner.getBearerHeader()
  });
  runner.assert.assertStatus(response2, 200);
});

// 3. Cleanup
test.afterEach(async () => {
  await runner.finish();
});
```

## Key Design Principles

### 1. Separation of Concerns
- **Tests**: Define WHAT to test
- **Data**: Store test data separately
- **Core**: HOW to execute tests
- **Config**: Environment settings

### 2. Reusability
- Runner can be reused across workflows
- Assertions are generic and reusable
- API Client handles all HTTP methods
- Logger works for any workflow

### 3. Maintainability
- Clear folder structure
- One responsibility per file
- Easy to add new workflows
- No code duplication

### 4. Simplicity
- No complex frameworks
- Minimal dependencies
- Clear naming conventions
- Straightforward flow

### 5. Observability
- All API calls logged
- Console output for debugging
- Azure API Logger integration
- Test summaries

## Adding New Workflows

```
1. Create test data file
   data/workflowX.data.ts
   ↓
2. Create test script
   tests/workflows/workflowX.spec.ts
   ↓
3. Add npm script (optional)
   "test:workflowX": "playwright test tests/workflows/workflowX.spec.ts"
   ↓
4. Run the test
   npm run test:workflowX
```

## Integration Points

### Azure API Logger
- **URL**: https://apilogger-digitalhub.azurewebsites.net/
- **Method**: POST /api/logs
- **Payload**: LogEntry object
- **Purpose**: Centralized logging for all environments

### Playwright
- **Test runner**: Executes tests
- **Request context**: Makes HTTP calls
- **Assertions**: Validates responses
- **Reporting**: Generates test reports

## Error Handling

```
API Call Error →  ApiClient catches → Returns response with error status
                         ↓
                  Logger logs error
                         ↓
                  Assertions fail
                         ↓
                  Test marked as failed
                         ↓
                  Summary shows failure
```

## Future Extensibility

The architecture supports:
- ✅ Adding new workflows (just add new files)
- ✅ Adding new assertion types (extend Assertion class)
- ✅ Adding new HTTP methods (extend ApiClient)
- ✅ Integrating other services (Hubspot, Slack, etc.)
- ✅ Adding database validation (new module in core/)
- ✅ Custom reporters (Playwright config)
- ✅ CI/CD integration (npm scripts work in any CI)

---

**Simple. Maintainable. Extensible.**
