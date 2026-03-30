/**
 * Runner - Execution Engine
 * Orchestrates test execution with API client, logging, and assertions
 */

import { ApiClient, ApiResponse, RequestOptions } from './apiClient';
import { Logger } from './logger';
import { Assertion } from './assertion';

export class Runner {
  private apiClient: ApiClient;
  private logger: Logger;
  private accessToken: string | null = null;

  constructor(workflowName: string) {
    this.apiClient = new ApiClient();
    this.logger = new Logger(workflowName);
  }

  /**
   * Initialize the runner
   */
  async init() {
    await this.apiClient.init();
  }

  /**
   * Execute a GET request
   */
  async get(step: string, url: string, options: RequestOptions = {}): Promise<ApiResponse> {
    console.log(`\n  → Sending GET request`);
    console.log(`  → URL: ${url}`);
    if (options.headers) {
      console.log(`  → Headers:`, JSON.stringify(options.headers, null, 2));
    }
    const response = await this.apiClient.get(url, options);
    await this.logger.logApiCall(step, 'GET', url, response, options.headers, null);
    return response;
  }

  /**
   * Execute a POST request
   */
  async post(step: string, url: string, options: RequestOptions = {}): Promise<ApiResponse> {
    const response = await this.apiClient.post(url, options);
    await this.logger.logApiCall(step, 'POST', url, response, options.headers, options.body);
    return response;
  }

  /**
   * Execute a PUT request
   */
  async put(step: string, url: string, options: RequestOptions = {}): Promise<ApiResponse> {
    const response = await this.apiClient.put(url, options);
    await this.logger.logApiCall(step, 'PUT', url, response, options.headers, options.body);
    return response;
  }

  /**
   * Execute a DELETE request
   */
  async delete(step: string, url: string, options: RequestOptions = {}): Promise<ApiResponse> {
    const response = await this.apiClient.delete(url, options);
    await this.logger.logApiCall(step, 'DELETE', url, response, options.headers, null);
    return response;
  }

  /**
   * Store access token from authentication
   */
  setAccessToken(token: string) {
    this.accessToken = token;
    console.log(`  ✓ Access token stored`);
  }

  /**
   * Get stored access token
   */
  getAccessToken(): string | null {
    return this.accessToken;
  }

  /**
   * Get bearer token header
   */
  getBearerHeader(): Record<string, string> {
    if (!this.accessToken) {
      throw new Error('Access token not set. Call setAccessToken() first.');
    }
    return {
      'Authorization': `Bearer ${this.accessToken}`
    };
  }

  /**
   * Get assertion utilities
   */
  get assert() {
    return Assertion;
  }

  /**
   * Get logger instance
   */
  getLogger(): Logger {
    return this.logger;
  }

  /**
   * Print summary and cleanup
   */
  async finish() {
    this.logger.printSummary();
    await this.apiClient.dispose();
  }
}
