# 🔄 Multi-API Testing Guide

## 📖 Overview

This guide shows how to test multiple APIs (Auth, Cart, Payment, etc.) with clean, reusable components.

---

## 🏗️ Architecture

### 1. **Service Configuration** (`src/config/services.ts`)
Define all your API services and endpoints in one place:

```typescript
export const SERVICES = {
  AUTH: {
    baseURL: 'https://api.example.com/auth',
    endpoints: {
      SIGNIN: '/api/v1/signin',
      SIGNUP: '/api/v1/signup',
      // ... more endpoints
    }
  },
  CART: { /* ... */ },
  PAYMENT: { /* ... */ }
};
```

### 2. **Service Clients** (`src/services/apiServices.ts`)
Reusable service classes for each API:

```typescript
// Easy to use in tests
const authService = new AuthService();
await authService.signin(username, password);

const cartService = new CartService(authToken);
await cartService.addItem(productId, quantity);
```

### 3. **Test Data** (`src/data/testData.ts`)
Centralized test data management:

```typescript
TestData.Auth.validUser
TestData.Products.sampleProduct
TestData.Payment.validCard
```

### 4. **Test Files** (`tests/api/`)
Clean, readable test files using the above components.

---

## 🚀 Quick Start

### Step 1: Update `.env` with Your API URLs

```env
# Authentication Service
AUTH_API_URL=https://your-auth-api.com

# Cart Service
CART_API_URL=https://your-cart-api.com

# Payment Service
PAYMENT_API_URL=https://your-payment-api.com

# Product Service
PRODUCT_API_URL=https://your-product-api.com

# Test Credentials
TEST_USERNAME=your-test-user@example.com
TEST_PASSWORD=YourPassword123
```

### Step 2: Update Service Configuration

Edit `src/config/services.ts` to match your actual endpoints:

```typescript
export const SERVICES = {
  AUTH: {
    baseURL: process.env.AUTH_API_URL || 'https://your-api.com',
    endpoints: {
      SIGNIN: '/v1/auth/signin',  // Update to your actual path
      SIGNUP: '/v1/auth/signup',
      // Add your actual endpoints
    }
  }
};
```

### Step 3: Update Test Data

Edit `src/data/testData.ts` with your actual test data:

```typescript
export const TestData = {
  Auth: {
    validUser: {
      username: process.env.TEST_USERNAME,
      password: process.env.TEST_PASSWORD
    }
  },
  Products: {
    sampleProduct: {
      id: 'your-actual-product-id',
      // ... your data
    }
  }
};
```

### Step 4: Run Tests

```bash
# Run all tests
npm test

# Run specific service tests
npm test -- tests/api/auth.spec.ts
npm test -- tests/api/cart.spec.ts
npm test -- tests/api/payment.spec.ts
```

---

## 📝 Adding a New API Service

### Example: Adding a "Shipping" Service

**1. Add to services.ts:**
```typescript
export const SERVICES = {
  // ... existing services
  SHIPPING: {
    baseURL: process.env.SHIPPING_API_URL || 'https://api.example.com/shipping',
    endpoints: {
      CALCULATE_SHIPPING: '/api/v1/shipping/calculate',
      GET_SHIPPING_OPTIONS: '/api/v1/shipping/options',
      TRACK_SHIPMENT: '/api/v1/shipping/track/:trackingId'
    }
  }
};
```

**2. Create service client in apiServices.ts:**
```typescript
export class ShippingService extends BaseApiService {
  constructor(authToken?: string) {
    const headers = authToken ? { 'Authorization': `Bearer ${authToken}` } : {};
    super(SERVICES.SHIPPING.baseURL, headers);
  }

  async calculateShipping(address: {
    country: string;
    zipCode: string;
    weight: number;
  }) {
    return await this.post(SERVICES.SHIPPING.endpoints.CALCULATE_SHIPPING, address);
  }

  async getShippingOptions(cartId: string) {
    return await this.get(SERVICES.SHIPPING.endpoints.GET_SHIPPING_OPTIONS, { cartId });
  }

  async trackShipment(trackingId: string) {
    return await this.get(SERVICES.SHIPPING.endpoints.TRACK_SHIPMENT, { trackingId });
  }
}
```

**3. Add test data:**
```typescript
// In src/data/testData.ts
Shipping: {
  address: {
    country: 'US',
    zipCode: '12345',
    weight: 2.5
  }
}
```

**4. Create test file:**
```typescript
// tests/api/shipping.spec.ts
import { test, expect } from '@playwright/test';
import { ShippingService } from '../../src/services/apiServices';
import { TestData } from '../../src/data/testData';

test.describe('Shipping API Tests', () => {
  let shippingService: ShippingService;

  test.beforeEach(async () => {
    shippingService = new ShippingService();
    await shippingService.init();
  });

  test.afterEach(async () => {
    await shippingService.dispose();
  });

  test('Should calculate shipping cost', async () => {
    const response = await shippingService.calculateShipping(
      TestData.Shipping.address
    );
    
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body).toHaveProperty('cost');
    
    console.log('✅ Shipping calculated:', body);
  });
});
```

---

## 🔗 Handling CURL/Third-Party Integrations

### Example: PayPal Integration

**1. Add to services:**
```typescript
PAYPAL: {
  baseURL: 'https://api.paypal.com/v2',
  endpoints: {
    CREATE_ORDER: '/checkout/orders',
    CAPTURE_ORDER: '/checkout/orders/:orderId/capture'
  }
}
```

**2. Create service with special auth:**
```typescript
export class PayPalService extends BaseApiService {
  constructor() {
    super(SERVICES.PAYPAL.baseURL);
  }

  async authenticate() {
    // PayPal uses Basic Auth for client credentials
    const auth = Buffer.from(
      `${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_SECRET}`
    ).toString('base64');
    
    this.defaultHeaders['Authorization'] = `Basic ${auth}`;
    await this.init();
  }

  async createOrder(orderData: unknown) {
    await this.authenticate();
    return await this.post(SERVICES.PAYPAL.endpoints.CREATE_ORDER, orderData);
  }
}
```

---

## 🎯 Best Practices

### 1. **Use Service Classes**
```typescript
// ✅ Good - Reusable
const authService = new AuthService();
await authService.signin(user, pass);

// ❌ Bad - Not reusable
await request.newContext().post('https://...', ...);
```

### 2. **Centralize Test Data**
```typescript
// ✅ Good
await authService.signin(
  TestData.Auth.validUser.username,
  TestData.Auth.validUser.password
);

// ❌ Bad
await authService.signin('hardcoded@email.com', 'hardcodedpass');
```

### 3. **Use beforeEach/afterEach for Cleanup**
```typescript
test.beforeEach(async () => {
  service = new MyService();
  await service.init();
});

test.afterEach(async () => {
  await service.dispose();
});
```

### 4. **Group Related Tests**
```typescript
test.describe('Cart - Add Items', () => {
  test('single item', async () => { /* ... */ });
  test('multiple items', async () => { /* ... */ });
});

test.describe('Cart - Remove Items', () => {
  test('remove single', async () => { /* ... */ });
  test('clear cart', async () => { /* ... */ });
});
```

---

## 🔄 Complete Workflow Example

### E-commerce Complete Flow Test

```typescript
test('Complete purchase flow', async () => {
  // 1. Authenticate
  const authService = new AuthService();
  await authService.init();
  const signInResponse = await authService.signin(username, password);
  const { accessToken } = await signInResponse.json();
  await authService.dispose();

  // 2. Add items to cart
  const cartService = new CartService(accessToken);
  await cartService.init();
  await cartService.addItem('prod-001', 2);
  await cartService.addItem('prod-002', 1);
  const cart = await (await cartService.getCart()).json();
  await cartService.dispose();

  // 3. Create order
  const orderService = new OrderService(accessToken);
  await orderService.init();
  const orderResponse = await orderService.createOrder({
    items: cart.items,
    shippingAddressId: 'addr-001',
    paymentMethodId: 'pm-001'
  });
  const { orderId } = await orderResponse.json();
  await orderService.dispose();

  // 4. Process payment
  const paymentService = new PaymentService(accessToken);
  await paymentService.init();
  const paymentResponse = await paymentService.createPayment({
    amount: cart.total,
    currency: 'USD',
    orderId: orderId,
    paymentMethodId: 'pm-001'
  });
  const { paymentId } = await paymentResponse.json();
  await paymentService.processPayment(paymentId);
  await paymentService.dispose();

  console.log('✅ Complete purchase flow successful');
});
```

---

## 🎓 Summary

With this structure:
- ✅ **Easy to add new APIs** - Just add config, service class, and tests
- ✅ **Reusable components** - No duplicate code
- ✅ **Clean tests** - Easy to read and maintain
- ✅ **Centralized data** - Change once, update everywhere
- ✅ **Type-safe** - Full TypeScript support
- ✅ **Scalable** - Handle hundreds of endpoints easily
