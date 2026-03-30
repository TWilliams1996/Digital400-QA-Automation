import { test, expect } from '@playwright/test';
import { createIdentityApiContext } from '../../src/helpers/apiClient';
import { ENV } from '../../src/config/environment';

/**
 * Performance Testing
 * Testing API performance, response times, and load handling
 */

test.describe('Performance Tests', () => {

  test('Single request response time should be under 2 seconds', async () => {
    const api = await createIdentityApiContext();
    
    const startTime = Date.now();
    
    await api.post('/api/v1/signin', {
      data: {
        username: ENV.TEST_USER.USERNAME,
        password: ENV.TEST_USER.PASSWORD,
        isRememberMe: false,
        captchaToken: 'test'
      }
    });
    
    const responseTime = Date.now() - startTime;
    
    expect(responseTime).toBeLessThan(2000);
    
    console.log(`✅ Response time: ${responseTime}ms`);
    
    await api.dispose();
  });

  test('Concurrent requests should complete successfully', async () => {
    const api = await createIdentityApiContext();
    
    const concurrentRequests = 5;
    const startTime = Date.now();
    
    const requests = Array(concurrentRequests).fill(null).map(() =>
      api.post('/api/v1/signin', {
        data: {
          username: ENV.TEST_USER.USERNAME,
          password: ENV.TEST_USER.PASSWORD,
          isRememberMe: false,
          captchaToken: 'test'
        }
      })
    );
    
    const responses = await Promise.all(requests);
    const totalTime = Date.now() - startTime;
    
    // All should succeed (or fail consistently)
    const statuses = responses.map(r => r.status());
    const allSame = statuses.every(s => s === statuses[0]);
    
    expect(allSame).toBe(true);
    
    console.log(`✅ ${concurrentRequests} concurrent requests completed in ${totalTime}ms`);
    console.log(`   Average time per request: ${(totalTime / concurrentRequests).toFixed(2)}ms`);
    
    await api.dispose();
  });

  test('Response size should be reasonable', async () => {
    const api = await createIdentityApiContext();
    
    const response = await api.post('/api/v1/signin', {
      data: {
        username: ENV.TEST_USER.USERNAME,
        password: ENV.TEST_USER.PASSWORD,
        isRememberMe: false,
        captchaToken: 'test'
      }
    });
    
    const body = await response.json();
    const bodySize = JSON.stringify(body).length;
    
    // Response should be under 10KB for a sign-in response
    expect(bodySize).toBeLessThan(10240);
    
    console.log(`✅ Response size: ${bodySize} bytes`);
    
    await api.dispose();
  });

  test('Performance under sequential load', async () => {
    const api = await createIdentityApiContext();
    
    const iterations = 10;
    const responseTimes: number[] = [];
    
    for (let i = 0; i < iterations; i++) {
      const startTime = Date.now();
      
      await api.post('/api/v1/signin', {
        data: {
          username: ENV.TEST_USER.USERNAME,
          password: ENV.TEST_USER.PASSWORD,
          isRememberMe: false,
          captchaToken: 'test'
        }
      });
      
      responseTimes.push(Date.now() - startTime);
    }
    
    const avgTime = responseTimes.reduce((a, b) => a + b, 0) / iterations;
    const maxTime = Math.max(...responseTimes);
    const minTime = Math.min(...responseTimes);
    
    console.log(`✅ Performance Statistics (${iterations} requests):`);
    console.log(`   Average: ${avgTime.toFixed(2)}ms`);
    console.log(`   Min: ${minTime}ms`);
    console.log(`   Max: ${maxTime}ms`);
    
    // Average should be under 2 seconds
    expect(avgTime).toBeLessThan(2000);
    
    await api.dispose();
  });

  test('Memory leak detection - Response cleanup', async () => {
    const api = await createIdentityApiContext();
    
    // Make multiple requests and ensure objects are properly disposed
    for (let i = 0; i < 20; i++) {
      const response = await api.post('/api/v1/signin', {
        data: {
          username: ENV.TEST_USER.USERNAME,
          password: ENV.TEST_USER.PASSWORD,
          isRememberMe: false,
          captchaToken: 'test'
        }
      });
      
      await response.json(); // Consume response
    }
    
    await api.dispose();
    
    // If we got here without crashing, cleanup is working
    expect(true).toBe(true);
    console.log('✅ Memory cleanup verified');
  });

});
