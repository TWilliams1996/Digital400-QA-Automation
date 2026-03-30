import { request, APIRequestContext } from '@playwright/test';
import { ENV } from '../config/environment';

/**
 * API Client Factory
 * Creates configured API contexts for different services
 */

export interface ApiContextOptions {
  baseURL?: string;
  headers?: Record<string, string>;
  timeout?: number;
}

/**
 * Create a basic API context
 */
export async function createApiContext(options?: ApiContextOptions): Promise<APIRequestContext> {
  return await request.newContext({
    baseURL: options?.baseURL || ENV.BASE_URL,
    extraHTTPHeaders: {
      'Content-Type': 'application/json',
      ...options?.headers
    },
    timeout: options?.timeout || ENV.TEST_TIMEOUT
  });
}

/**
 * Create an Identity API context with organization token
 */
export async function createIdentityApiContext(): Promise<APIRequestContext> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };
  
  if (ENV.ORGANIZATION_TOKEN) {
    headers['Organization-Token'] = ENV.ORGANIZATION_TOKEN;
  }
  
  return await request.newContext({
    baseURL: ENV.IDENTITY_BASE_URL,
    extraHTTPHeaders: headers,
    timeout: ENV.TEST_TIMEOUT
  });
}

/**
 * Create an authenticated API context with access token
 */
export async function createAuthenticatedApiContext(accessToken: string): Promise<APIRequestContext> {
  return await request.newContext({
    baseURL: ENV.BASE_URL,
    extraHTTPHeaders: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    },
    timeout: ENV.TEST_TIMEOUT
  });
}

/**
 * Create API Logger context
 */
export async function createApiLoggerContext(): Promise<APIRequestContext> {
  return await request.newContext({
    baseURL: ENV.API_LOGGER,
    extraHTTPHeaders: {
      'Content-Type': 'application/json'
    },
    timeout: ENV.TEST_TIMEOUT
  });
}

/**
 * API Client Class for better organization
 */
export class ApiClient {
  private context: APIRequestContext;

  constructor(context: APIRequestContext) {
    this.context = context;
  }

  /**
   * Make a GET request
   */
  async get(url: string, options?: Record<string, unknown>) {
    const startTime = Date.now();
    const response = await this.context.get(url, options);
    const responseTime = Date.now() - startTime;
    
    return {
      response,
      responseTime,
      status: response.status(),
      body: await response.json().catch(() => null)
    };
  }

  /**
   * Make a POST request
   */
  async post(url: string, data: unknown, options?: Record<string, unknown>) {
    const startTime = Date.now();
    const response = await this.context.post(url, {
      data,
      ...options
    });
    const responseTime = Date.now() - startTime;
    
    return {
      response,
      responseTime,
      status: response.status(),
      body: await response.json().catch(() => null)
    };
  }

  /**
   * Make a PUT request
   */
  async put(url: string, data: unknown, options?: Record<string, unknown>) {
    const startTime = Date.now();
    const response = await this.context.put(url, {
      data,
      ...options
    });
    const responseTime = Date.now() - startTime;
    
    return {
      response,
      responseTime,
      status: response.status(),
      body: await response.json().catch(() => null)
    };
  }

  /**
   * Make a DELETE request
   */
  async delete(url: string, options?: Record<string, unknown>) {
    const startTime = Date.now();
    const response = await this.context.delete(url, options);
    const responseTime = Date.now() - startTime;
    
    return {
      response,
      responseTime,
      status: response.status(),
      body: await response.json().catch(() => null)
    };
  }

  /**
   * Dispose of the context
   */
  async dispose() {
    await this.context.dispose();
  }
}
