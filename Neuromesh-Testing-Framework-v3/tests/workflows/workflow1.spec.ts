/**
 * Workflow 1: Sign In and Get Customer Validation
 * 
 * Steps:
 * 1. Sign in to the application
 * 2. Validate sign-in response
 * 3. Extract access token
 * 4. Get customer details using the access token
 * 5. Validate customer response
 */

import { test } from '@playwright/test';
import { Runner } from '../../core/runner';
import { workflow1Data } from '../../data/workflow1.data';

test.describe('Workflow 1 - Sign In and Get Customer', () => {
  let runner: Runner;

  test.beforeEach(async () => {
    // Initialize runner
    runner = new Runner(workflow1Data.workflowName);
    await runner.init();
  });

  test.afterEach(async () => {
    // Cleanup and print summary
    await runner.finish();
  });

  test('should sign in successfully and get customer details', async () => {
    console.log(`\n========== ${workflow1Data.workflowName} ==========\n`);

    // ============================================
    // STEP 1: Sign In
    // ============================================
    console.log('STEP 1: Sign In to Application');
    
    const signInResponse = await runner.post(
      'Sign In',
      workflow1Data.signIn.url,
      {
        headers: workflow1Data.signIn.headers,
        body: workflow1Data.signIn.body
      }
    );

    // Assertions for Sign In
    console.log('\nValidating Sign In Response:');
    runner.assert.assertStatus(signInResponse, 200, 'Sign in should return 200 OK');
    runner.assert.assertMessageType(signInResponse, workflow1Data.signIn.expectedResponse.messageType);
    runner.assert.assertMessageCode(signInResponse, workflow1Data.signIn.expectedResponse.messageCode);
    runner.assert.assertHasData(signInResponse);
    runner.assert.assertFieldExists(signInResponse, 'data.accessToken');
    runner.assert.assertFieldExists(signInResponse, 'data.refreshToken');
    runner.assert.assertNotEmpty(signInResponse, 'data.accessToken');

    // Extract and store access token
    const accessToken = (signInResponse.body as Record<string, unknown>).data as Record<string, unknown>;
    const token = accessToken.accessToken as string;
    runner.setAccessToken(token);
    console.log(`\nAccess Token: ${token.substring(0, 50)}...`);

    // ============================================
    // STEP 2: Get Customer Details
    // ============================================
    console.log('\n\nSTEP 2: Get Customer Details');

    const getCustomerResponse = await runner.get(
      'Get Customer',
      workflow1Data.getCustomer.url,
      {
        headers: {
          ...workflow1Data.getCustomer.headers,
          ...runner.getBearerHeader()
        }
      }
    );

    // Assertions for Get Customer
    console.log('\nValidating Get Customer Response:');
    runner.assert.assertStatus(getCustomerResponse, 200, 'Get customer should return 200 OK');
    runner.assert.assertMessageType(getCustomerResponse, workflow1Data.getCustomer.expectedResponse.messageType);
    runner.assert.assertMessageCode(getCustomerResponse, workflow1Data.getCustomer.expectedResponse.messageCode);
    runner.assert.assertHasData(getCustomerResponse);
    
    // Validate customer data fields
    runner.assert.assertFieldExists(getCustomerResponse, 'data.fullName');
    runner.assert.assertFieldExists(getCustomerResponse, 'data.firstName');
    runner.assert.assertFieldExists(getCustomerResponse, 'data.lastName');
    runner.assert.assertFieldExists(getCustomerResponse, 'data.emailAddress');
    runner.assert.assertFieldExists(getCustomerResponse, 'data.accountCode');
    runner.assert.assertFieldExists(getCustomerResponse, 'data.roles');
    runner.assert.assertFieldExists(getCustomerResponse, 'data.permissions');
    
    // Validate expected values
    runner.assert.assertFieldEquals(
      getCustomerResponse,
      'data.emailAddress',
      workflow1Data.getCustomer.expectedResponse.data.emailAddress
    );
    runner.assert.assertFieldEquals(
      getCustomerResponse,
      'data.accountCode',
      workflow1Data.getCustomer.expectedResponse.data.accountCode
    );
    runner.assert.assertFieldEquals(
      getCustomerResponse,
      'data.isNonTradeAccount',
      workflow1Data.getCustomer.expectedResponse.data.isNonTradeAccount
    );

    // Validate roles array
    runner.assert.assertFieldExists(getCustomerResponse, 'data.roles');
    runner.assert.assertFieldContains(getCustomerResponse, 'data.roles', 'NON_TRADE');

    // Validate permissions array has items
    runner.assert.assertNotEmpty(getCustomerResponse, 'data.permissions');

    console.log('\n✅ Workflow 1 completed successfully!\n');
  });
});
