import { createApiLoggerContext, createIdentityApiContext } from './apiClient';
import { ENV } from '../config/environment';

/**
 * Advanced API Logger Helper
 * Comprehensive logging functionality for API testing
 */

export interface ApiLogEntry {
  url: string;
  method: string;
  status: number;
  requestBody?: any;
  response?: any;
  timestamp: string;
  headers?: Record<string, string>;
  responseTime?: number;
  errorMessage?: string;
  testName?: string;
  browser?: string;
  [key: string]: any;
}

/**
 * Log API call to the logging service
 */
export async function logToApiLogger(logData: ApiLogEntry | Record<string, unknown>): Promise<void> {
  try {
    const logger = await createApiLoggerContext();
    await logger.post('/api/signin', {
      data: {
        ...logData,
        timestamp: logData.timestamp || new Date().toISOString(),
        environment: 'test'
      },
      headers: {
        'Content-Type': 'application/json'
      }
    });
    await logger.dispose();
  } catch (error) {
    console.error('Failed to log to API logger:', error);
  }
}

/**
 * Get a successful sign-in log entry
 */
export async function getSigninLog(): Promise<ApiLogEntry> {
  const api = await createIdentityApiContext();
  
  const payload = {
    username: ENV.TEST_USER.USERNAME,
    password: ENV.TEST_USER.PASSWORD,
    isRememberMe: false,
    captchaToken: 'mocked-captcha-token'
  };

  const startTime = Date.now();
  const response = await api.post('/api/v1/signin', { data: payload });
  const responseTime = Date.now() - startTime;
  
  const responseBody = await response.json();
  
  const logEntry: ApiLogEntry = {
    url: `${ENV.IDENTITY_BASE_URL}/api/v1/signin`,
    method: 'POST',
    status: response.status(),
    requestBody: payload,
    response: responseBody,
    timestamp: new Date().toISOString(),
    headers: response.headers(),
    responseTime,
  };

  await api.dispose();
  return logEntry;
}

/**
 * Get an invalid sign-in log entry (wrong credentials)
 */
export async function getInvalidSigninLog(): Promise<ApiLogEntry> {
  const api = await createIdentityApiContext();
  
  const payload = {
    username: 'invalid@user.com',
    password: 'wrongpassword',
    isRememberMe: false,
    captchaToken: 'mocked-captcha-token'
  };

  const startTime = Date.now();
  const response = await api.post('/api/v1/signin', { data: payload });
  const responseTime = Date.now() - startTime;
  
  const responseBody = await response.json().catch(() => null);
  
  const logEntry: ApiLogEntry = {
    url: `${ENV.IDENTITY_BASE_URL}/api/v1/signin`,
    method: 'POST',
    status: response.status(),
    requestBody: payload,
    response: responseBody,
    timestamp: new Date().toISOString(),
    headers: response.headers(),
    responseTime,
    errorMessage: 'Invalid credentials'
  };

  await api.dispose();
  return logEntry;
}

/**
 * Get sign-in log with missing fields
 */
export async function getMissingFieldsLog(missingField: 'username' | 'password'): Promise<ApiLogEntry> {
  const api = await createIdentityApiContext();
  
  const payload: any = {
    isRememberMe: false,
    captchaToken: 'mocked-captcha-token'
  };
  
  if (missingField !== 'username') {
    payload.username = ENV.TEST_USER.USERNAME;
  }
  
  if (missingField !== 'password') {
    payload.password = ENV.TEST_USER.PASSWORD;
  }

  const startTime = Date.now();
  const response = await api.post('/api/v1/signin', { data: payload });
  const responseTime = Date.now() - startTime;
  
  const responseBody = await response.json().catch(() => null);
  
  const logEntry: ApiLogEntry = {
    url: `${ENV.IDENTITY_BASE_URL}/api/v1/signin`,
    method: 'POST',
    status: response.status(),
    requestBody: payload,
    response: responseBody,
    timestamp: new Date().toISOString(),
    headers: response.headers(),
    responseTime,
    errorMessage: `Missing field: ${missingField}`
  };

  await api.dispose();
  return logEntry;
}

/**
 * Create a custom log entry
 */
export function createLogEntry(
  url: string,
  method: string,
  status: number,
  options?: Partial<ApiLogEntry>
): ApiLogEntry {
  return {
    url,
    method,
    status,
    timestamp: new Date().toISOString(),
    ...options
  };
}

/**
 * Format log entry for console output
 */
export function formatLogForConsole(log: ApiLogEntry): string {
  return `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 API Log Entry
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔗 URL: ${log.url}
📝 Method: ${log.method}
📊 Status: ${log.status}
⏱️  Response Time: ${log.responseTime}ms
🕐 Timestamp: ${log.timestamp}
${log.testName ? `🧪 Test: ${log.testName}` : ''}
${log.errorMessage ? `❌ Error: ${log.errorMessage}` : ''}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `.trim();
}
