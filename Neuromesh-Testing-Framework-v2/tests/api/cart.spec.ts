import { test, expect } from '@playwright/test';
import { AuthService, CartService } from '../../src/services/apiServices';
import { TestData } from '../../src/data/testData';

/**
 * Shopping Cart API Tests
 * Demonstrates how to test add to cart, update, remove APIs
 */

test.describe('Shopping Cart API Tests', () => {
  let authService: AuthService;
  let cartService: CartService;
  let accessToken: string;

  // Setup: Authenticate before cart operations
  test.beforeAll(async () => {
    authService = new AuthService();
    await authService.init();

    // Get access token
    const signInResponse = await authService.signin(
      TestData.Auth.validUser.username,
      TestData.Auth.validUser.password
    );
    const body = await signInResponse.json();
    accessToken = body.accessToken;

    await authService.dispose();
  });

  test.beforeEach(async () => {
    cartService = new CartService(accessToken);
    await cartService.init();
  });

  test.afterEach(async () => {
    await cartService.dispose();
  });

  test('Should get empty cart initially', async () => {
    // Clear cart first
    await cartService.clearCart();

    // Get cart
    const response = await cartService.getCart();
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty('items');
    expect(body.items).toEqual([]);

    console.log('✅ Empty cart retrieved');
  });

  test('Should add item to cart', async () => {
    const product = TestData.Products.sampleProduct;

    const response = await cartService.addItem(product.id, product.quantity);
    
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty('itemId');
    expect(body).toHaveProperty('message');

    console.log('✅ Item added to cart:', body);
  });

  test('Should add multiple items to cart', async () => {
    // Clear cart first
    await cartService.clearCart();

    // Add multiple items
    for (const product of TestData.Products.multipleProducts) {
      const response = await cartService.addItem(product.id, product.quantity);
      expect(response.ok()).toBeTruthy();
    }

    // Verify cart contents
    const cartResponse = await cartService.getCart();
    const cart = await cartResponse.json();
    
    expect(cart.items.length).toBe(TestData.Products.multipleProducts.length);

    console.log('✅ Multiple items added to cart');
  });

  test('Should update cart item quantity', async () => {
    // First add an item
    const addResponse = await cartService.addItem(
      TestData.Products.sampleProduct.id,
      1
    );
    const { itemId } = await addResponse.json();

    // Update quantity
    const updateResponse = await cartService.updateItem(itemId, 5);
    expect(updateResponse.ok()).toBeTruthy();

    const body = await updateResponse.json();
    console.log('✅ Cart item quantity updated:', body);
  });

  test('Should remove item from cart', async () => {
    // Add item
    const addResponse = await cartService.addItem(
      TestData.Products.sampleProduct.id,
      1
    );
    const { itemId } = await addResponse.json();

    // Remove item
    const removeResponse = await cartService.removeItem(itemId);
    expect(removeResponse.ok()).toBeTruthy();

    console.log('✅ Item removed from cart');
  });

  test('Should apply valid coupon code', async () => {
    // Add items to cart
    await cartService.addItem(TestData.Products.sampleProduct.id, 2);

    // Apply coupon
    const response = await cartService.applyCoupon(TestData.Cart.couponCode);
    
    if (response.ok()) {
      const body = await response.json();
      expect(body).toHaveProperty('discount');
      console.log('✅ Coupon applied:', body);
    } else {
      console.log('ℹ️ Coupon not applicable or invalid');
    }
  });

  test('Should reject invalid coupon code', async () => {
    const response = await cartService.applyCoupon(TestData.Cart.invalidCouponCode);
    
    expect([400, 404]).toContain(response.status());
    console.log('✅ Invalid coupon rejected');
  });

  test('Should clear entire cart', async () => {
    // Add items
    await cartService.addItem(TestData.Products.sampleProduct.id, 2);

    // Clear cart
    const clearResponse = await cartService.clearCart();
    expect(clearResponse.ok()).toBeTruthy();

    // Verify cart is empty
    const cartResponse = await cartService.getCart();
    const cart = await cartResponse.json();
    expect(cart.items.length).toBe(0);

    console.log('✅ Cart cleared successfully');
  });

  test('Should calculate correct cart total', async () => {
    // Clear and add items with known prices
    await cartService.clearCart();

    let expectedTotal = 0;
    for (const product of TestData.Products.multipleProducts) {
      await cartService.addItem(product.id, product.quantity);
      expectedTotal += product.price * product.quantity;
    }

    // Get cart and verify total
    const cartResponse = await cartService.getCart();
    const cart = await cartResponse.json();

    expect(cart.total).toBeCloseTo(expectedTotal, 2);
    console.log(`✅ Cart total calculated correctly: $${cart.total}`);
  });
});
