import { request, APIRequestContext } from '@playwright/test';
import { SERVICES, buildEndpoint } from '../config/services';

/**
 * Generic API Service Client
 * Reusable base class for all API services
 */
export class BaseApiService {
  protected context: APIRequestContext | null = null;
  protected baseURL: string;
  protected defaultHeaders: Record<string, string>;

  constructor(baseURL: string, headers?: Record<string, string>) {
    this.baseURL = baseURL;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      ...headers
    };
  }

  async init(): Promise<void> {
    this.context = await request.newContext({
      baseURL: this.baseURL,
      extraHTTPHeaders: this.defaultHeaders
    });
  }

  async setAuthToken(token: string): Promise<void> {
    this.defaultHeaders['Authorization'] = `Bearer ${token}`;
    if (this.context) {
      await this.context.dispose();
    }
    await this.init();
  }

  async get(endpoint: string, params?: Record<string, string>) {
    if (!this.context) await this.init();
    const url = buildEndpoint(endpoint, params);
    return await this.context!.get(url);
  }

  async post(endpoint: string, data: unknown, params?: Record<string, string>) {
    if (!this.context) await this.init();
    const url = buildEndpoint(endpoint, params);
    return await this.context!.post(url, { data });
  }

  async put(endpoint: string, data: unknown, params?: Record<string, string>) {
    if (!this.context) await this.init();
    const url = buildEndpoint(endpoint, params);
    return await this.context!.put(url, { data });
  }

  async delete(endpoint: string, params?: Record<string, string>) {
    if (!this.context) await this.init();
    const url = buildEndpoint(endpoint, params);
    return await this.context!.delete(url);
  }

  async dispose(): Promise<void> {
    if (this.context) {
      await this.context.dispose();
      this.context = null;
    }
  }
}

/**
 * Authentication Service Client
 */
export class AuthService extends BaseApiService {
  constructor() {
    super(SERVICES.AUTH.baseURL);
  }

  async signin(username: string, password: string, isRememberMe = false) {
    return await this.post(SERVICES.AUTH.endpoints.SIGNIN, {
      username,
      password,
      isRememberMe,
      captchaToken: 'test-token'
    });
  }

  async signup(userData: {
    email: string;
    username: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }) {
    return await this.post(SERVICES.AUTH.endpoints.SIGNUP, userData);
  }

  async logout() {
    return await this.post(SERVICES.AUTH.endpoints.LOGOUT, {});
  }

  async refreshToken(refreshToken: string) {
    return await this.post(SERVICES.AUTH.endpoints.REFRESH_TOKEN, { refreshToken });
  }

  async forgotPassword(email: string) {
    return await this.post(SERVICES.AUTH.endpoints.FORGOT_PASSWORD, { email });
  }

  async resetPassword(token: string, newPassword: string) {
    return await this.post(SERVICES.AUTH.endpoints.RESET_PASSWORD, {
      token,
      newPassword
    });
  }
}

/**
 * Cart Service Client
 */
export class CartService extends BaseApiService {
  constructor(authToken?: string) {
    const headers = authToken ? { 'Authorization': `Bearer ${authToken}` } : {};
    super(SERVICES.CART.baseURL, headers);
  }

  async getCart() {
    return await this.get(SERVICES.CART.endpoints.GET_CART);
  }

  async addItem(productId: string, quantity: number, options?: Record<string, unknown>) {
    return await this.post(SERVICES.CART.endpoints.ADD_ITEM, {
      productId,
      quantity,
      ...options
    });
  }

  async updateItem(itemId: string, quantity: number) {
    return await this.put(
      SERVICES.CART.endpoints.UPDATE_ITEM,
      { quantity },
      { itemId }
    );
  }

  async removeItem(itemId: string) {
    return await this.delete(SERVICES.CART.endpoints.REMOVE_ITEM, { itemId });
  }

  async clearCart() {
    return await this.post(SERVICES.CART.endpoints.CLEAR_CART, {});
  }

  async applyCoupon(couponCode: string) {
    return await this.post(SERVICES.CART.endpoints.APPLY_COUPON, { couponCode });
  }
}

/**
 * Payment Service Client
 */
export class PaymentService extends BaseApiService {
  constructor(authToken?: string) {
    const headers = authToken ? { 'Authorization': `Bearer ${authToken}` } : {};
    super(SERVICES.PAYMENT.baseURL, headers);
  }

  async createPayment(paymentData: {
    amount: number;
    currency: string;
    orderId: string;
    paymentMethodId: string;
  }) {
    return await this.post(SERVICES.PAYMENT.endpoints.CREATE_PAYMENT, paymentData);
  }

  async getPayment(paymentId: string) {
    return await this.get(SERVICES.PAYMENT.endpoints.GET_PAYMENT, { paymentId });
  }

  async processPayment(paymentId: string, paymentDetails?: Record<string, unknown>) {
    return await this.post(
      SERVICES.PAYMENT.endpoints.PROCESS_PAYMENT,
      paymentDetails || {},
      { paymentId }
    );
  }

  async refundPayment(paymentId: string, amount?: number, reason?: string) {
    return await this.post(
      SERVICES.PAYMENT.endpoints.REFUND_PAYMENT,
      { amount, reason },
      { paymentId }
    );
  }

  async getPaymentMethods() {
    return await this.get(SERVICES.PAYMENT.endpoints.PAYMENT_METHODS);
  }

  async addPaymentMethod(methodData: {
    type: string;
    cardNumber?: string;
    expiryDate?: string;
    cvv?: string;
    [key: string]: unknown;
  }) {
    return await this.post(SERVICES.PAYMENT.endpoints.ADD_PAYMENT_METHOD, methodData);
  }
}

/**
 * Product Service Client
 */
export class ProductService extends BaseApiService {
  constructor() {
    super(SERVICES.PRODUCT.baseURL);
  }

  async listProducts(filters?: Record<string, unknown>) {
    return await this.get(SERVICES.PRODUCT.endpoints.LIST_PRODUCTS);
  }

  async getProduct(productId: string) {
    return await this.get(SERVICES.PRODUCT.endpoints.GET_PRODUCT, { productId });
  }

  async searchProducts(query: string, filters?: Record<string, unknown>) {
    return await this.post(SERVICES.PRODUCT.endpoints.SEARCH_PRODUCTS, {
      query,
      ...filters
    });
  }

  async getCategories() {
    return await this.get(SERVICES.PRODUCT.endpoints.PRODUCT_CATEGORIES);
  }
}

/**
 * Order Service Client
 */
export class OrderService extends BaseApiService {
  constructor(authToken?: string) {
    const headers = authToken ? { 'Authorization': `Bearer ${authToken}` } : {};
    super(SERVICES.ORDER.baseURL, headers);
  }

  async createOrder(orderData: {
    items: Array<{ productId: string; quantity: number }>;
    shippingAddressId: string;
    paymentMethodId: string;
    [key: string]: unknown;
  }) {
    return await this.post(SERVICES.ORDER.endpoints.CREATE_ORDER, orderData);
  }

  async getOrder(orderId: string) {
    return await this.get(SERVICES.ORDER.endpoints.GET_ORDER, { orderId });
  }

  async listOrders(filters?: Record<string, unknown>) {
    return await this.get(SERVICES.ORDER.endpoints.LIST_ORDERS);
  }

  async cancelOrder(orderId: string, reason?: string) {
    return await this.post(
      SERVICES.ORDER.endpoints.CANCEL_ORDER,
      { reason },
      { orderId }
    );
  }

  async getOrderHistory() {
    return await this.get(SERVICES.ORDER.endpoints.ORDER_HISTORY);
  }
}
