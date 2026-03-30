/**
 * Service Configuration
 * Define all your API services and their endpoints
 */

export const SERVICES = {
  // Authentication Service
  AUTH: {
    baseURL: process.env.AUTH_API_URL || 'https://api.example.com/auth',
    endpoints: {
      SIGNIN: '/api/v1/signin',
      SIGNUP: '/api/v1/signup',
      LOGOUT: '/api/v1/logout',
      REFRESH_TOKEN: '/api/v1/refresh',
      FORGOT_PASSWORD: '/api/v1/forgot-password',
      RESET_PASSWORD: '/api/v1/reset-password'
    }
  },

  // Shopping Cart Service
  CART: {
    baseURL: process.env.CART_API_URL || 'https://api.example.com/cart',
    endpoints: {
      GET_CART: '/api/v1/cart',
      ADD_ITEM: '/api/v1/cart/items',
      UPDATE_ITEM: '/api/v1/cart/items/:itemId',
      REMOVE_ITEM: '/api/v1/cart/items/:itemId',
      CLEAR_CART: '/api/v1/cart/clear',
      APPLY_COUPON: '/api/v1/cart/coupon'
    }
  },

  // Payment Service
  PAYMENT: {
    baseURL: process.env.PAYMENT_API_URL || 'https://api.example.com/payment',
    endpoints: {
      CREATE_PAYMENT: '/api/v1/payments',
      GET_PAYMENT: '/api/v1/payments/:paymentId',
      PROCESS_PAYMENT: '/api/v1/payments/:paymentId/process',
      REFUND_PAYMENT: '/api/v1/payments/:paymentId/refund',
      PAYMENT_METHODS: '/api/v1/payment-methods',
      ADD_PAYMENT_METHOD: '/api/v1/payment-methods'
    }
  },

  // Product Service
  PRODUCT: {
    baseURL: process.env.PRODUCT_API_URL || 'https://api.example.com/products',
    endpoints: {
      LIST_PRODUCTS: '/api/v1/products',
      GET_PRODUCT: '/api/v1/products/:productId',
      SEARCH_PRODUCTS: '/api/v1/products/search',
      PRODUCT_CATEGORIES: '/api/v1/categories'
    }
  },

  // Order Service
  ORDER: {
    baseURL: process.env.ORDER_API_URL || 'https://api.example.com/orders',
    endpoints: {
      CREATE_ORDER: '/api/v1/orders',
      GET_ORDER: '/api/v1/orders/:orderId',
      LIST_ORDERS: '/api/v1/orders',
      CANCEL_ORDER: '/api/v1/orders/:orderId/cancel',
      ORDER_HISTORY: '/api/v1/orders/history'
    }
  },

  // User Service
  USER: {
    baseURL: process.env.USER_API_URL || 'https://api.example.com/users',
    endpoints: {
      GET_PROFILE: '/api/v1/users/profile',
      UPDATE_PROFILE: '/api/v1/users/profile',
      GET_ADDRESSES: '/api/v1/users/addresses',
      ADD_ADDRESS: '/api/v1/users/addresses',
      UPDATE_ADDRESS: '/api/v1/users/addresses/:addressId'
    }
  }
};

/**
 * Helper function to build endpoint URL with parameters
 * @example buildEndpoint(SERVICES.CART.endpoints.UPDATE_ITEM, { itemId: '123' })
 */
export function buildEndpoint(endpoint: string, params?: Record<string, string>): string {
  let url = endpoint;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url = url.replace(`:${key}`, value);
    });
  }
  return url;
}

/**
 * Get full URL for a service endpoint
 */
export function getServiceUrl(service: keyof typeof SERVICES, endpoint: string, params?: Record<string, string>): string {
  const serviceConfig = SERVICES[service];
  const baseURL = serviceConfig.baseURL;
  const builtEndpoint = buildEndpoint(endpoint, params);
  return `${baseURL}${builtEndpoint}`;
}
