/**
 * Assertion Utilities
 * Provides clear assertion methods for API response validation
 */

import { expect } from '@playwright/test';
import { ApiResponse } from './apiClient';

export class Assertion {
  /**
   * Assert response status code
   */
  static assertStatus(response: ApiResponse, expectedStatus: number, message?: string) {
    const msg = message || `Expected status ${expectedStatus}, but got ${response.status}`;
    expect(response.status, msg).toBe(expectedStatus);
    console.log(`  ✓ Status Code: ${response.status}`);
  }

  /**
   * Assert response contains specific field
   */
  static assertFieldExists(response: ApiResponse, fieldPath: string) {
    const value = this.getNestedValue(response.body, fieldPath);
    expect(value, `Field '${fieldPath}' does not exist in response`).toBeDefined();
    console.log(`  ✓ Field exists: ${fieldPath}`);
  }

  /**
   * Assert response field equals expected value
   */
  static assertFieldEquals(response: ApiResponse, fieldPath: string, expectedValue: unknown) {
    const actualValue = this.getNestedValue(response.body, fieldPath);
    expect(actualValue, `Field '${fieldPath}' value mismatch`).toBe(expectedValue);
    console.log(`  ✓ ${fieldPath} = ${expectedValue}`);
  }

  /**
   * Assert response field contains substring
   */
  static assertFieldContains(response: ApiResponse, fieldPath: string, substring: string) {
    const value = this.getNestedValue(response.body, fieldPath);
    expect(String(value), `Field '${fieldPath}' does not contain '${substring}'`).toContain(substring);
    console.log(`  ✓ ${fieldPath} contains: ${substring}`);
  }

  /**
   * Assert response message type
   */
  static assertMessageType(response: ApiResponse, expectedType: string) {
    const messageType = (response.body as Record<string, unknown>)?.messageType;
    expect(messageType, `Expected messageType '${expectedType}', but got '${messageType}'`).toBe(expectedType);
    console.log(`  ✓ Message Type: ${messageType}`);
  }

  /**
   * Assert response message code
   */
  static assertMessageCode(response: ApiResponse, expectedCode: string) {
    const messageCode = (response.body as Record<string, unknown>)?.messageCode;
    expect(messageCode, `Expected messageCode '${expectedCode}', but got '${messageCode}'`).toBe(expectedCode);
    console.log(`  ✓ Message Code: ${messageCode}`);
  }

  /**
   * Assert response has data object
   */
  static assertHasData(response: ApiResponse) {
    const body = response.body as Record<string, unknown>;
    expect(body?.data, 'Response does not contain data object').toBeDefined();
    expect(body.data, 'Data object is null').not.toBeNull();
    console.log(`  ✓ Response has data object`);
  }

  /**
   * Assert array length
   */
  static assertArrayLength(response: ApiResponse, fieldPath: string, expectedLength: number) {
    const array = this.getNestedValue(response.body, fieldPath) as unknown[];
    expect(Array.isArray(array), `Field '${fieldPath}' is not an array`).toBeTruthy();
    expect(array.length, `Array length mismatch for '${fieldPath}'`).toBe(expectedLength);
    console.log(`  ✓ ${fieldPath}.length = ${expectedLength}`);
  }

  /**
   * Assert field is not empty
   */
  static assertNotEmpty(response: ApiResponse, fieldPath: string) {
    const value = this.getNestedValue(response.body, fieldPath);
    expect(value, `Field '${fieldPath}' is empty`).toBeTruthy();
    console.log(`  ✓ ${fieldPath} is not empty`);
  }

  /**
   * Custom assertion with callback
   */
  static assertCustom(response: ApiResponse, assertionFn: (body: unknown) => boolean, message: string) {
    const result = assertionFn(response.body);
    expect(result, message).toBeTruthy();
    console.log(`  ✓ ${message}`);
  }

  /**
   * Helper: Get nested value from object using dot notation
   */
  private static getNestedValue(obj: unknown, path: string): unknown {
    return path.split('.').reduce((current: unknown, key: string) => (current as Record<string, unknown>)?.[key], obj);
  }

  /**
   * Assert response time is within limit
   */
  static assertResponseTime(response: ApiResponse, maxDuration: number) {
    expect(response.duration, `Response time ${response.duration}ms exceeded ${maxDuration}ms`).toBeLessThanOrEqual(maxDuration);
    console.log(`  ✓ Response Time: ${response.duration}ms (within ${maxDuration}ms)`);
  }
}
