/**
 * API Client
 * Handles all HTTP requests with proper headers and error handling
 */

import { APIRequestContext, request } from '@playwright/test';

export interface ApiResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: unknown;
  duration: number;
}

export interface RequestOptions {
  headers?: Record<string, string>;
  body?: unknown;
  params?: Record<string, string>;
}

export class ApiClient {
  private context: APIRequestContext | null = null;

  async init() {
    this.context = await request.newContext({
      ignoreHTTPSErrors: true,
      timeout: 60000,
      extraHTTPHeaders: {
        'Accept': 'application/json, text/plain, */*',
        'Connection': 'keep-alive'
      }
    });
  }

  async get(url: string, options: RequestOptions = {}): Promise<ApiResponse> {
    const startTime = Date.now();
    try {
      const response = await this.context!.get(url, {
        headers: options.headers,
        params: options.params,
        timeout: 60000,
        failOnStatusCode: false
      });
      const duration = Date.now() - startTime;

      return {
        status: response.status(),
        statusText: response.statusText(),
        headers: response.headers(),
        body: await response.json().catch(() => response.text()),
        duration
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      console.error(`\n❌ API Request Failed:`);
      console.error(`   URL: ${url}`);
      console.error(`   Error: ${error instanceof Error ? error.message : String(error)}`);
      console.error(`   Duration: ${duration}ms`);
      throw error;
    }
  }

  async post(url: string, options: RequestOptions = {}): Promise<ApiResponse> {
    const startTime = Date.now();
    try {
      const response = await this.context!.post(url, {
        headers: options.headers,
        data: options.body,
        timeout: 60000,
        failOnStatusCode: false
      });
      const duration = Date.now() - startTime;

      return {
        status: response.status(),
        statusText: response.statusText(),
        headers: response.headers(),
        body: await response.json().catch(() => response.text()),
        duration
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      console.error(`\n❌ API Request Failed:`);
      console.error(`   URL: ${url}`);
      console.error(`   Error: ${error instanceof Error ? error.message : String(error)}`);
      console.error(`   Duration: ${duration}ms`);
      throw error;
    }
  }

  async put(url: string, options: RequestOptions = {}): Promise<ApiResponse> {
    const startTime = Date.now();
    const response = await this.context!.put(url, {
      headers: options.headers,
      data: options.body
    });
    const duration = Date.now() - startTime;

    return {
      status: response.status(),
      statusText: response.statusText(),
      headers: response.headers(),
      body: await response.json().catch(() => response.text()),
      duration
    };
  }

  async delete(url: string, options: RequestOptions = {}): Promise<ApiResponse> {
    const startTime = Date.now();
    const response = await this.context!.delete(url, {
      headers: options.headers
    });
    const duration = Date.now() - startTime;

    return {
      status: response.status(),
      statusText: response.statusText(),
      headers: response.headers(),
      body: await response.json().catch(() => response.text()),
      duration
    };
  }

  async dispose() {
    if (this.context) {
      await this.context.dispose();
    }
  }
}
