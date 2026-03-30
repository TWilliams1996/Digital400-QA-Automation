import { test, expect } from '@playwright/test';
import { AuthService, PaymentService, OrderService } from '../../src/services/apiServices';
import { TestData, TestDataGenerator } from '../../src/data/testData';

/**
 * Payment API Tests
 * Demonstrates how to test payment processing, refunds, payment methods
 */

test.describe('Payment API Tests', () => {
  let authService: AuthService;
  let paymentService: PaymentService;
  let orderService: OrderService;
  let accessToken: string;

  test.beforeAll(async () => {
    // Authenticate
    authService = new AuthService();
    await authService.init();

    const signInResponse = await authService.signin(
      TestData.Auth.validUser.username,
      TestData.Auth.validUser.password
    );
    const body = await signInResponse.json();
    accessToken = body.accessToken;

    await authService.dispose();
  });

  test.beforeEach(async () => {
    paymentService = new PaymentService(accessToken);
    await paymentService.init();
  });

  test.afterEach(async () => {
    await paymentService.dispose();
  });

  test('Should create a payment', async () => {
    const paymentData = {
      amount: TestData.Payment.paymentAmount.amount,
      currency: TestData.Payment.paymentAmount.currency,
      orderId: TestDataGenerator.generateOrderId(),
      paymentMethodId: 'pm-test-001'
    };

    const response = await paymentService.createPayment(paymentData);

    expect(response.status()).toBe(
      TestData.Expectations.Payment.createPaymentResponse.statusCode
    );

    const body = await response.json();
    
    // Verify required fields
    TestData.Expectations.Payment.createPaymentResponse.requiredFields.forEach(field => {
      expect(body).toHaveProperty(field);
    });

    console.log('✅ Payment created:', body);
  });

  test('Should get payment details', async () => {
    // First create a payment
    const createResponse = await paymentService.createPayment({
      amount: 99.99,
      currency: 'USD',
      orderId: TestDataGenerator.generateOrderId(),
      paymentMethodId: 'pm-test-001'
    });
    const { paymentId } = await createResponse.json();

    // Get payment details
    const getResponse = await paymentService.getPayment(paymentId);
    expect(getResponse.ok()).toBeTruthy();

    const body = await getResponse.json();
    expect(body.paymentId).toBe(paymentId);

    console.log('✅ Payment details retrieved:', body);
  });

  test('Should process a payment successfully', async () => {
    // Create payment
    const createResponse = await paymentService.createPayment({
      amount: 149.99,
      currency: 'USD',
      orderId: TestDataGenerator.generateOrderId(),
      paymentMethodId: 'pm-test-001'
    });
    const { paymentId } = await createResponse.json();

    // Process payment
    const processResponse = await paymentService.processPayment(paymentId, {
      cardNumber: TestData.Payment.validCard.cardNumber,
      cvv: TestData.Payment.validCard.cvv
    });

    expect(processResponse.status()).toBe(
      TestData.Expectations.Payment.processPaymentResponse.statusCode
    );

    const body = await processResponse.json();
    expect(body).toHaveProperty('transactionId');
    expect(body.status).toBe('completed');

    console.log('✅ Payment processed successfully:', body);
  });

  test('Should fail payment with invalid card', async () => {
    // Create payment
    const createResponse = await paymentService.createPayment({
      amount: 99.99,
      currency: 'USD',
      orderId: TestDataGenerator.generateOrderId(),
      paymentMethodId: 'pm-test-001'
    });
    const { paymentId } = await createResponse.json();

    // Try to process with invalid card
    const processResponse = await paymentService.processPayment(paymentId, {
      cardNumber: TestData.Payment.invalidCard.cardNumber,
      cvv: TestData.Payment.invalidCard.cvv
    });

    expect([400, 402, 422]).toContain(processResponse.status());

    const body = await processResponse.json();
    expect(body).toHaveProperty('error');

    console.log('✅ Invalid card rejected:', body.error);
  });

  test('Should refund a payment', async () => {
    // Create and process payment first
    const createResponse = await paymentService.createPayment({
      amount: 199.99,
      currency: 'USD',
      orderId: TestDataGenerator.generateOrderId(),
      paymentMethodId: 'pm-test-001'
    });
    const { paymentId } = await createResponse.json();

    await paymentService.processPayment(paymentId);

    // Refund payment
    const refundResponse = await paymentService.refundPayment(
      paymentId,
      199.99,
      'Customer request'
    );

    expect(refundResponse.ok()).toBeTruthy();

    const body = await refundResponse.json();
    expect(body).toHaveProperty('refundId');
    expect(body.status).toBe('refunded');

    console.log('✅ Payment refunded:', body);
  });

  test('Should get payment methods list', async () => {
    const response = await paymentService.getPaymentMethods();

    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    expect(Array.isArray(body)).toBeTruthy();

    console.log('✅ Payment methods retrieved:', body);
  });

  test('Should add a new payment method', async () => {
    const response = await paymentService.addPaymentMethod(
      TestData.Payment.validCard
    );

    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    expect(body).toHaveProperty('paymentMethodId');

    console.log('✅ Payment method added:', body);
  });

  test('Should validate payment amount limits', async () => {
    // Test minimum amount
    const minAmountResponse = await paymentService.createPayment({
      amount: 0.01,
      currency: 'USD',
      orderId: TestDataGenerator.generateOrderId(),
      paymentMethodId: 'pm-test-001'
    });

    expect([200, 201, 400, 422]).toContain(minAmountResponse.status());

    // Test maximum amount (if applicable)
    const maxAmountResponse = await paymentService.createPayment({
      amount: 999999.99,
      currency: 'USD',
      orderId: TestDataGenerator.generateOrderId(),
      paymentMethodId: 'pm-test-001'
    });

    expect([200, 201, 400, 422]).toContain(maxAmountResponse.status());

    console.log('✅ Payment amount validation tested');
  });

  test('Should handle duplicate payment attempts', async () => {
    const orderId = TestDataGenerator.generateOrderId();

    // Create first payment
    const firstResponse = await paymentService.createPayment({
      amount: 99.99,
      currency: 'USD',
      orderId: orderId,
      paymentMethodId: 'pm-test-001'
    });
    expect(firstResponse.ok()).toBeTruthy();

    // Try to create duplicate payment with same orderId
    const duplicateResponse = await paymentService.createPayment({
      amount: 99.99,
      currency: 'USD',
      orderId: orderId,
      paymentMethodId: 'pm-test-001'
    });

    // Should either succeed or return 409 Conflict
    expect([200, 201, 409]).toContain(duplicateResponse.status());

    console.log('✅ Duplicate payment handling tested');
  });
});
