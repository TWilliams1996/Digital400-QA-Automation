# 📐 Architecture Overview

## System Architecture

The Neuromesh Testing Framework follows a modular, layered architecture designed for maintainability, scalability, and ease of use.  

```
┌─────────────────────────────────────────────────────────────┐
│                     Test Execution Layer                     │
│  (Playwright Test Runner + Custom Reporter)                 │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────┴──────────────────────────────────────┐
│                   Test Organization Layer                    │
│  ┌──────────┐  ┌──────────┐  ┌────────────┐  ┌──────────┐ │
│  │Validation│  │ Security │  │Performance │  │Workflows │ │
│  │  Tests   │  │  Tests   │  │   Tests    │  │  Tests   │ │
│  └──────────┘  └──────────┘  └────────────┘  └──────────┘ │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────┴──────────────────────────────────────┐
│                     Helper Layer                             │
│  ┌────────────┐  ┌─────────────┐  ┌──────────────────────┐ │
│  │ API Client │  │   Logger    │  │  AI Validator        │ │
│  └────────────┘  └─────────────┘  └──────────────────────┘ │
│  ┌──────────────────────────┐  ┌──────────────────────────┐ │
│  │   Schema Validator       │  │   Custom Assertions      │ │
│  └──────────────────────────┘  └──────────────────────────┘ │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────┴──────────────────────────────────────┐
│                   Configuration Layer                        │
│  ┌─────────────────┐  ┌──────────────┐  ┌────────────────┐ │
│  │  Environment    │  │   Schemas    │  │  Test Data     │ │
│  │    Config       │  │              │  │                │ │
│  └─────────────────┘  └──────────────┘  └────────────────┘ │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────┴──────────────────────────────────────┐
│                   Infrastructure Layer                       │
│  ┌──────────────┐  ┌─────────────┐  ┌──────────────────┐   │
│  │ Azure OpenAI │  │  Test APIs  │  │   Dashboard      │   │
│  └──────────────┘  └─────────────┘  └──────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## Core Components

### 1. Test Execution Layer

**Playwright Test Runner**
- Manages test discovery and execution
- Handles parallel test execution
- Provides retry mechanisms
- Generates test artifacts (screenshots, videos, traces)

**Custom Reporter**
- Formats test output
- Generates JSON reports for dashboard
- Creates markdown summaries
- Provides real-time test feedback

### 2. Test Organization Layer

Tests are organized by category for better maintainability:

**Validation Tests** (`tests/validation/`)
- API response structure validation
- Schema validation
- Data type checking
- Response header validation

**Security Tests** (`tests/security/`)
- SQL injection testing
- XSS attack testing
- Authentication/authorization testing
- Rate limiting validation

**Performance Tests** (`tests/performance/`)
- Response time validation
- Load testing
- Concurrent request handling
- Memory leak detection

**Workflow Tests** (`tests/workflows/`)
- End-to-end workflow testing
- Multi-step API sequences
- State management validation

### 3. Helper Layer

**API Client** (`src/helpers/apiClient.ts`)
```typescript
// Provides pre-configured API contexts
createApiContext()           // Basic API client
createIdentityApiContext()   // Identity service client
createAuthenticatedApiContext(token) // Authenticated client
ApiClient class              // Object-oriented client
```

**Logger** (`src/helpers/logger.ts`)
```typescript
// Logging and monitoring
logToApiLogger(data)         // Send logs to logger service
getSigninLog()              // Get successful sign-in logs
getInvalidSigninLog()       // Get error sign-in logs
createLogEntry()            // Create custom log entries
```

**AI Validator** (`src/helpers/aiValidator.ts`)
```typescript
// AI-powered validation
validateWithAI(log, expected)  // General AI validation
validateResponseStructure()    // Structure validation
detectSecurityIssues()        // Security scanning
generateTestSuggestions()     // Test generation
```

**Schema Validator** (`src/helpers/schemaValidator.ts`)
```typescript
// JSON Schema validation
validateSchema(data, schema)   // Validate against schema
validateResponseStructure()    // Structure validation
validateDateTime()            // Date format validation
validateToken()              // Token format validation
``` 

### 4. Configuration Layer

**Environment Config** (`src/config/environment.ts`)
- Centralized configuration management
- Environment variable validation
- Type-safe configuration access
- Default value handling

**Schemas** (`src/schemas/`)
- JSON schemas for API responses
- Reusable validation schemas
- Type definitions

### 5. Infrastructure Layer

**Azure OpenAI**
- Powers AI validation features
- Provides intelligent analysis
- Detects security vulnerabilities
- Suggests test improvements

**Dashboard** (`src/dashboard/`)
- Express server for test results 
- Real-time test monitoring
- Interactive HTML interface
- REST API for test data

---

## Data Flow

### Test Execution Flow

```
1. Test Runner starts
   ↓
2. Load configuration from environment
   ↓
3. Initialize API clients and helpers
   ↓
4. Execute test cases
   ├── Make API request
   ├── Log request/response
   ├── Validate response
   │   ├── Schema validation
   │   ├── AI validation
   │   └── Custom assertions
   ├── Collect metrics
   └── Generate artifacts
   ↓
5. Custom reporter processes results
   ├── Console output
   ├── JSON reports
   └── Markdown summaries
   ↓
6. Dashboard displays results
```

### API Request Flow

```
Test Case
  ↓
API Client (Helper)
  ↓
Network Request
  ↓
API Server
  ↓
Response
  ↓
Logger (if configured)
  ↓
Validators (Schema, AI, Custom)
  ↓
Assertions
  ↓
Test Result
```

---

## Design Patterns

### 1. Factory Pattern
Used in API client creation:
```typescript
createApiContext()
createIdentityApiContext()
createAuthenticatedApiContext(token)
```

### 2. Builder Pattern
Used in log entry creation:
```typescript
createLogEntry(url, method, status)
  .withResponseTime(123)
  .withHeaders(headers)
  .build()
```

### 3. Strategy Pattern
Multiple validation strategies:
- Schema validation (Ajv)
- AI validation (Azure OpenAI)
- Custom validation (manual checks)

### 4. Singleton Pattern
Configuration and environment are loaded once and reused.

---

## Key Design Decisions

### Why Playwright?
- **Multi-browser support** - Test across Chrome, Firefox, Safari
- **API testing** - Built-in `request` context for API calls
- **TypeScript first** - Excellent TypeScript support
- **Rich reporting** - HTML reports, traces, screenshots
- **Active development** - Backed by Microsoft

### Why TypeScript?
- **Type safety** - Catch errors at compile time
- **Better IDE support** - IntelliSense, refactoring
- **Maintainability** - Self-documenting code
- **Scalability** - Easier to work with large codebases

### Why Separate Helpers?
- **Reusability** - Use same helpers across all tests
- **Testability** - Helpers can be tested independently
- **Maintainability** - Changes in one place affect all tests
- **Clarity** - Tests focus on what to test, not how

### Why Dashboard?
- **Visibility** - See results without digging through logs
- **Accessibility** - Non-technical stakeholders can view results
- **Real-time** - Monitor tests as they run
- **Historical** - Track trends over time

---

## Scalability Considerations

### Horizontal Scaling
- Tests can run in parallel across multiple workers
- Dashboard can be deployed separately
- Multiple test environments supported

### Vertical Scaling
- Modular architecture allows adding new test categories
- Helper layer can be extended without changing tests
- New validation strategies can be added easily

### Performance Optimization
- Reuse API contexts where possible
- Cache configuration
- Lazy load AI validator only when needed
- Parallel test execution enabled by default

---

## Security Architecture

### Secrets Management
- All secrets in `.env` file (gitignored)
- No hardcoded credentials
- Environment validation on startup

### Test Isolation
- Each test gets fresh API context
- No shared state between tests
- API contexts properly disposed

### Secure Communication
- HTTPS for all API calls
- Proper header handling
- Token validation

---

## Extension Points

The framework is designed to be extended:

1. **Custom Validators** - Add new validation helpers
2. **Custom Reporters** - Create specialized reporters
3. **New Test Categories** - Add folders under `tests/`
4. **Custom API Clients** - Extend `ApiClient` class
5. **Dashboard Features** - Add endpoints to dashboard server
6. **AI Models** - Switch OpenAI models or providers

---

## Testing Philosophy

### Pyramid Approach
```
        /\        Unit Tests (Component level)
       /  \       
      /    \      Integration Tests (API level) ← We focus here
     /______\     
    /        \    E2E Tests (Full workflow)
   /__________\   
```

### Test Categories
- **Happy Path** - Normal, expected behavior
- **Error Cases** - Invalid input, error conditions
- **Edge Cases** - Boundary conditions, limits
- **Security** - Attacks, vulnerabilities
- **Performance** - Speed, load, scalability

---

## Maintenance Strategy

### Regular Tasks
- Update dependencies monthly
- Review and update schemas quarterly
- Audit test coverage
- Review AI prompts for accuracy
- Clean up obsolete tests

### Code Quality
- TypeScript strict mode enabled
- Consistent naming conventions
- Comprehensive JSDoc comments
- Regular refactoring

---

## Future Enhancements

### Planned Features
- [ ] Test history tracking
- [ ] Performance trend charts
- [ ] Email notifications
- [ ] Slack/Teams integration
- [ ] CI/CD pipeline templates
- [ ] Visual regression testing
- [ ] API mocking capabilities
- [ ] Load testing with K6 integration

---

**Document Version:** 2.0  
**Last Updated:** 2026-03-15
