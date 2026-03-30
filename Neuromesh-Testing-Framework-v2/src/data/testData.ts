/**
 * Test Data Providers
 * Centralized test data management
 */

export const TestData = {
  // Authentication Test Data
  Auth: {
    validUser: {
      username: process.env.TEST_USERNAME || 'testuser@example.com',
      password: process.env.TEST_PASSWORD || 'Test@1234',
      email: process.env.TEST_USER_EMAIL || 'testuser@example.com'
    },
    invalidUser: {
      username: 'invalid@example.com',
      password: 'WrongPassword123'
    },
    newUser: {
      email: `test${Date.now()}@example.com`,
      username: `testuser${Date.now()}`,
      password: 'NewUser@123',
      firstName: 'Test',
      lastName: 'User'
    }
  },

  // Product Test Data
  Products: {
    sampleProduct: {
      id: 'prod-001',
      name: 'Test Product',
      price: 99.99,
      quantity: 1
    },
    multipleProducts: [
      { id: 'prod-001', name: 'Product 1', price: 29.99, quantity: 2 },
      { id: 'prod-002', name: 'Product 2', price: 49.99, quantity: 1 },
      { id: 'prod-003', name: 'Product 3', price: 19.99, quantity: 3 }
    ],
    searchQuery: 'test product'
  },

  // Cart Test Data
  Cart: {
    items: [
      { productId: 'prod-001', quantity: 2 },
      { productId: 'prod-002', quantity: 1 }
    ],
    couponCode: 'SAVE10',
    invalidCouponCode: 'INVALID123'
  },

  // Payment Test Data
  Payment: {
    validCard: {
      type: 'credit_card',
      cardNumber: '4111111111111111',
      expiryDate: '12/25',
      cvv: '123',
      cardholderName: 'Test User'
    },
    invalidCard: {
      type: 'credit_card',
      cardNumber: '0000000000000000',
      expiryDate: '01/20',
      cvv: '000',
      cardholderName: 'Invalid User'
    },
    paymentAmount: {
      amount: 149.97,
      currency: 'USD'
    }
  },

  // Order Test Data
  Order: {
    shippingAddress: {
      street: '123 Test Street',
      city: 'Test City',
      state: 'TS',
      zipCode: '12345',
      country: 'US'
    },
    orderItems: [
      { productId: 'prod-001', quantity: 2, price: 29.99 },
      { productId: 'prod-002', quantity: 1, price: 49.99 }
    ]
  },

  // API Response Expectations
  Expectations: {
    Auth: {
      signInResponse: {
        statusCode: 200,
        requiredFields: ['accessToken', 'refreshToken', 'expiresIn'],
        tokenMinLength: 32
      },
      errorResponse: {
        statusCodes: [400, 401, 403],
        requiredFields: ['message', 'error']
      }
    },
    Cart: {
      getCartResponse: {
        statusCode: 200,
        requiredFields: ['items', 'total', 'itemCount']
      },
      addItemResponse: {
        statusCode: 200,
        requiredFields: ['itemId', 'message']
      }
    },
    Payment: {
      createPaymentResponse: {
        statusCode: 201,
        requiredFields: ['paymentId', 'status', 'amount']
      },
      processPaymentResponse: {
        statusCode: 200,
        requiredFields: ['transactionId', 'status', 'timestamp']
      }
    }
  }
};

/**
 * Generate dynamic test data
 */
export class TestDataGenerator {
  static generateEmail(): string {
    return `test${Date.now()}${Math.random().toString(36).substring(7)}@example.com`;
  }

  static generateUsername(): string {
    return `user${Date.now()}${Math.random().toString(36).substring(7)}`;
  }

  static generatePassword(): string {
    return `Pass${Math.random().toString(36).substring(2)}@123`;
  }

  static generateOrderId(): string {
    return `ORD-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;
  }

  static generateProductId(): string {
    return `PROD-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;
  }

  static generateCouponCode(): string {
    return `COUPON${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
  }
}
