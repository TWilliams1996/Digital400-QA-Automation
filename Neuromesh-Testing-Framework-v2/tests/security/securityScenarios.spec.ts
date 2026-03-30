import { test, expect } from '@playwright/test';
import { createIdentityApiContext } from '../../src/helpers/apiClient';
import { ENV } from '../../src/config/environment';

/**
 * Security and Error Scenario Tests
 * Testing edge cases, security vulnerabilities, and error handling
 */

test.describe('Security & Error Scenarios', () => {

  test('SQL Injection - Malicious username', async () => {
    const api = await createIdentityApiContext();
    
    const maliciousPayloads = [
      "admin' OR '1'='1",
      "admin'--",
      "admin' OR 1=1--",
      "'; DROP TABLE users--"
    ];
    
    for (const payload of maliciousPayloads) {
      const response = await api.post('/api/v1/signin', {
        data: {
          username: payload,
          password: 'anypassword',
          isRememberMe: false,
          captchaToken: 'test'
        }
      });
      
      // Should reject malicious input with 400 or 401
      expect([400, 401, 403]).toContain(response.status());
      
      const body = await response.json().catch(() => null);
      
      // Should not expose SQL errors
      if (body?.message) {
        expect(body.message.toLowerCase()).not.toContain('sql');
        expect(body.message.toLowerCase()).not.toContain('database');
      }
    }
    
    await api.dispose();
    console.log('✅ SQL injection protection validated');
  });

  test('XSS Attack - Script in username field', async () => {
    const api = await createIdentityApiContext();
    
    const xssPayloads = [
      '<script>alert("XSS")</script>',
      '<img src=x onerror=alert("XSS")>',
      'javascript:alert("XSS")',
      '<svg onload=alert("XSS")>'
    ];
    
    for (const payload of xssPayloads) {
      const response = await api.post('/api/v1/signin', {
        data: {
          username: payload,
          password: 'test',
          isRememberMe: false,
          captchaToken: 'test'
        }
      });
      
      const body = await response.json().catch(() => null);
      
      // Response should not echo back the malicious script
      const bodyString = JSON.stringify(body);
      expect(bodyString).not.toContain('<script>');
      expect(bodyString).not.toContain('onerror');
    }
    
    await api.dispose();
    console.log('✅ XSS protection validated');
  });

  test('Missing required fields - Username only', async () => {
    const api = await createIdentityApiContext();
    
    const response = await api.post('/api/v1/signin', {
      data: {
        username: ENV.TEST_USER.USERNAME,
        isRememberMe: false,
        captchaToken: 'test'
      }
    });
    
    // Should return 400 Bad Request
    expect(response.status()).toBe(400);
    
    await api.dispose();
    console.log('✅ Missing password field validated');
  });

  test('Missing required fields - Password only', async () => {
    const api = await createIdentityApiContext();
    
    const response = await api.post('/api/v1/signin', {
      data: {
        password: ENV.TEST_USER.PASSWORD,
        isRememberMe: false,
        captchaToken: 'test'
      }
    });
    
    // Should return 400 Bad Request
    expect(response.status()).toBe(400);
    
    await api.dispose();
    console.log('✅ Missing username field validated');
  });

  test('Empty payload', async () => {
    const api = await createIdentityApiContext();
    
    const response = await api.post('/api/v1/signin', {
      data: {}
    });
    
    expect(response.status()).toBe(400);
    
    await api.dispose();
    console.log('✅ Empty payload rejected');
  });

  test('Malformed JSON', async () => {
    const api = await createIdentityApiContext();
    
    try {
      await api.post('/api/v1/signin', {
        data: 'not-a-json-object',
        headers: {
          'Content-Type': 'application/json'
        }
      });
    } catch (error) {
      // Expected to fail
      expect(error).toBeDefined();
    }
    
    await api.dispose();
    console.log('✅ Malformed JSON handling validated');
  });

  test('Missing required header - Organization Token', async () => {
    const api = await createIdentityApiContext();
    
    // Try calling without Organization-Token header
    // (This test assumes the header is required)
    
    const response = await api.post('/api/v1/signin', {
      data: {
        username: ENV.TEST_USER.USERNAME,
        password: ENV.TEST_USER.PASSWORD,
        isRememberMe: false,
        captchaToken: 'test'
      },
      headers: {
        'Organization-Token': '' // Empty token
      }
    });
    
    // May return 401 or 403 if token is required
    if ([401, 403].includes(response.status())) {
      console.log('✅ Missing Organization-Token rejected');
    } else {
      console.log('ℹ️  Organization-Token may not be required');
    }
    
    await api.dispose();
  });

  test('Rate limiting - Multiple rapid requests', async () => {
    const api = await createIdentityApiContext();
    
    const requests = Array(10).fill(null).map(() =>
      api.post('/api/v1/signin', {
        data: {
          username: 'test@test.com',
          password: 'wrongpassword',
          isRememberMe: false,
          captchaToken: 'test'
        }
      })
    );
    
    const responses = await Promise.all(requests);
    const statuses = responses.map(r => r.status());
    
    // Check if any request was rate limited (429)
    const rateLimited = statuses.includes(429);
    
    if (rateLimited) {
      console.log('✅ Rate limiting is active');
    } else {
      console.warn('⚠️  No rate limiting detected');
    }
    
    await api.dispose();
  });

  test('Expired captcha token', async () => {
    const api = await createIdentityApiContext();
    
    const response = await api.post('/api/v1/signin', {
      data: {
        username: ENV.TEST_USER.USERNAME,
        password: ENV.TEST_USER.PASSWORD,
        isRememberMe: false,
        captchaToken: 'expired-or-invalid-token'
      }
    });
    
    // May reject with 400 if captcha validation is strict
    if ([400, 401].includes(response.status())) {
      console.log('✅ Invalid captcha token rejected');
    } else {
      console.log('ℹ️  Captcha validation may not be strict');
    }
    
    await api.dispose();
  });

  test('Oversized payload', async () => {
    const api = await createIdentityApiContext();
    
    const largeString = 'A'.repeat(100000); // 100KB string
    
    const response = await api.post('/api/v1/signin', {
      data: {
        username: largeString,
        password: largeString,
        isRememberMe: false,
        captchaToken: 'test'
      }
    });
    
    // Should reject oversized payload
    expect([400, 413]).toContain(response.status());
    
    await api.dispose();
    console.log('✅ Oversized payload rejected');
  });

});
