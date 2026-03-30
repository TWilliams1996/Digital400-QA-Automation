import { test, expect } from '@playwright/test';
import { AuthService } from '../../src/services/apiServices';
import { TestData } from '../../src/data/testData';

/**
 * Authentication API Tests
 * Demonstrates how to test sign-in, sign-up, logout APIs
 */

test.describe('Authentication API Tests', () => {
  let authService: AuthService;

  test.beforeEach(async () => {
    authService = new AuthService();
    await authService.init();
  });

  test.afterEach(async () => {
    await authService.dispose();
  });

  test('Should successfully sign in with valid credentials', async () => {
    // Use reusable service and test data
    const response = await authService.signin(
      TestData.Auth.validUser.username,
      TestData.Auth.validUser.password
    );

    // Validate response
    expect(response.status()).toBe(TestData.Expectations.Auth.signInResponse.statusCode);

    const body = await response.json();
    
    // Check required fields
    TestData.Expectations.Auth.signInResponse.requiredFields.forEach(field => {
      expect(body).toHaveProperty(field);
    });

    // Validate token format
    expect(body.accessToken.length).toBeGreaterThan(
      TestData.Expectations.Auth.signInResponse.tokenMinLength
    );

    console.log('✅ Sign-in successful');
  });

  test('Should fail with invalid credentials', async () => {
    const response = await authService.signin(
      TestData.Auth.invalidUser.username,
      TestData.Auth.invalidUser.password
    );

    // Should return error status
    expect(TestData.Expectations.Auth.errorResponse.statusCodes).toContain(
      response.status()
    );

    const body = await response.json();
    expect(body).toHaveProperty('message');

    console.log('✅ Invalid credentials rejected correctly');
  });

  test('Should successfully sign up new user', async () => {
    const response = await authService.signup(TestData.Auth.newUser);

    expect(response.status()).toBeGreaterThanOrEqual(200);
    expect(response.status()).toBeLessThan(300);

    const body = await response.json();
    console.log('✅ New user registered:', body);
  });

  test('Should successfully logout', async () => {
    // First sign in
    const signInResponse = await authService.signin(
      TestData.Auth.validUser.username,
      TestData.Auth.validUser.password
    );
    const { accessToken } = await signInResponse.json();

    // Set auth token
    await authService.setAuthToken(accessToken);

    // Logout
    const logoutResponse = await authService.logout();
    expect(logoutResponse.ok()).toBeTruthy();

    console.log('✅ Logout successful');
  });

  test('Should validate refresh token flow', async () => {
    // Sign in
    const signInResponse = await authService.signin(
      TestData.Auth.validUser.username,
      TestData.Auth.validUser.password
    );
    const { refreshToken } = await signInResponse.json();

    // Refresh token
    const refreshResponse = await authService.refreshToken(refreshToken);
    expect(refreshResponse.ok()).toBeTruthy();

    const body = await refreshResponse.json();
    expect(body).toHaveProperty('accessToken');

    console.log('✅ Token refresh successful');
  });
});
