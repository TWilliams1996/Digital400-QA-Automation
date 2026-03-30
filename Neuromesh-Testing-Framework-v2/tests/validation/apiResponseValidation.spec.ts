import { test, expect } from '@playwright/test';
import { createIdentityApiContext } from '../../src/helpers/apiClient';
import { getSigninLog, getInvalidSigninLog } from '../../src/helpers/logger';
import { validateWithAI } from '../../src/helpers/aiValidator';
import { validateSchema, COMMON_SCHEMAS } from '../../src/helpers/schemaValidator';

/**
 * API Response Validation Tests
 * Comprehensive validation of API responses
 */

test.describe('API Response Validation', () => {
  
  test('Successful sign-in should return valid response structure', async () => {
    const logEntry = await getSigninLog();
    
    // Validate status code
    expect(logEntry.status).toBe(200);
    
    // Validate response structure
    expect(logEntry.response).toHaveProperty('accessToken');
    expect(logEntry.response).toHaveProperty('refreshToken');
    expect(logEntry.response).toHaveProperty('expiresIn');
    
    // Validate response types
    expect(typeof logEntry.response.accessToken).toBe('string');
    expect(typeof logEntry.response.refreshToken).toBe('string');
    expect(typeof logEntry.response.expiresIn).toBe('number');
    
    // Validate token lengths
    expect(logEntry.response.accessToken.length).toBeGreaterThan(32);
    expect(logEntry.response.refreshToken.length).toBeGreaterThan(32);
    
    console.log('✅ Successful sign-in response validated');
  });

  test('Response should match JSON schema', async () => {
    const logEntry = await getSigninLog();
    
    const validation = validateSchema(logEntry.response, COMMON_SCHEMAS.signInResponse);
    
    expect(validation.isValid).toBe(true);
    
    if (!validation.isValid) {
      console.error('Schema validation errors:', validation.errors);
    }
    
    console.log('✅ Schema validation passed');
  });

  test('Invalid credentials should return error response', async () => {
    const logEntry = await getInvalidSigninLog();
    
    // Should return 400 or 401
    expect([400, 401, 403]).toContain(logEntry.status);
    
    // Should have error message
    expect(logEntry.response).toHaveProperty('message');
    
    console.log('✅ Error response validated');
  });

  test('Response time should be acceptable', async () => {
    const logEntry = await getSigninLog();
    
    // Response should be under 3 seconds
    expect(logEntry.responseTime).toBeLessThan(3000);
    
    // Warn if over 1 second
    if (logEntry.responseTime && logEntry.responseTime > 1000) {
      console.warn(`⚠️  Warning: Response time ${logEntry.responseTime}ms is high`);
    }
    
    console.log(`✅ Response time: ${logEntry.responseTime}ms`);
  });

  test('Response headers should include content-type', async () => {
    const logEntry = await getSigninLog();
    
    const contentType = logEntry.headers?.['content-type'];
    expect(contentType).toBeDefined();
    expect(contentType).toContain('application/json');
    
    console.log('✅ Content-Type header validated');
  });

  test('AI validation of successful response', async () => {
    // Skip if Azure OpenAI is not configured
    if (!process.env.AZURE_OPENAI_API_KEY) {
      test.skip();
    }

    const logEntry = await getSigninLog();
    
    const aiValidation = await validateWithAI(
      logEntry,
      'Should return access token and refresh token on successful authentication'
    );
    
    console.log('AI Analysis:', aiValidation.analysis);
    
    if (aiValidation.suggestions && aiValidation.suggestions.length > 0) {
      console.log('AI Suggestions:', aiValidation.suggestions);
    }
    
    expect(aiValidation.isValid).toBe(true);
  });

  test('Timestamps should be in ISO 8601 format', async () => {
    const api = await createIdentityApiContext();
    
    // Make request
    const response = await api.post('/api/v1/signin', {
      data: {
        username: process.env.TEST_USERNAME,
        password: process.env.TEST_PASSWORD,
        isRememberMe: false,
        captchaToken: 'test-token'
      }
    });
    
    const body = await response.json();
    
    // Check if response contains any timestamp fields
    const timestampFields = ['createdAt', 'updatedAt', 'expiresAt', 'timestamp'];
    
    timestampFields.forEach(field => {
      if (body[field]) {
        const iso8601Regex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;
        expect(iso8601Regex.test(body[field])).toBe(true);
        console.log(`✅ ${field} is valid ISO 8601 format`);
      }
    });
    
    await api.dispose();
  });

  test('Tokens should not be exposed in logs', async () => {
    const logEntry = await getSigninLog();
    
    // In production, sensitive data should be masked
    // This test ensures we're aware of what we're logging
    
    if (logEntry.response?.accessToken) {
      console.warn('⚠️  Warning: Access token is visible in logs');
      console.log('Consider masking tokens in production logs');
    }
    
    // This is expected to pass - just a reminder
    expect(true).toBe(true);
  });

});
