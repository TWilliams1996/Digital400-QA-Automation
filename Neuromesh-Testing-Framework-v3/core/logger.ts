/**
 * API Logger
 * Logs all API requests and responses to Azure API Logger service
 */

import { config } from '../config/env';
import { ApiResponse } from './apiClient';

export interface LogEntry {
  timestamp: string;
  workflow: string;
  step: string;
  method: string;
  url: string;
  requestHeaders?: Record<string, unknown>;
  requestBody?: unknown;
  responseStatus: number;
  responseBody: unknown;
  duration: number;
  success: boolean;
}

export class Logger {
  private logs: LogEntry[] = [];
  private workflowName: string;

  constructor(workflowName: string) {
    this.workflowName = workflowName;
  }

  /**
   * Log an API request and response
   */
  async logApiCall(
    step: string,
    method: string,
    url: string,
    response: ApiResponse,
    requestHeaders?: Record<string, unknown>,
    requestBody?: unknown
  ) {
    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      workflow: this.workflowName,
      step,
      method,
      url,
      requestHeaders,
      requestBody,
      responseStatus: response.status,
      responseBody: response.body,
      duration: response.duration,
      success: response.status >= 200 && response.status < 300
    };

    this.logs.push(logEntry);

    // Console output for debugging
    console.log(`\n[${ logEntry.timestamp}] ${this.workflowName} - ${step}`);
    console.log(`  ${method} ${url}`);
    console.log(`  Status: ${response.status} (${response.duration}ms)`);
    
    // Send to API Logger service
    await this.sendToApiLogger(logEntry);
  }

  /**
   * Send log entry to Azure API Logger service
   */
  private async sendToApiLogger(logEntry: LogEntry) {
    try {
      const response = await fetch(`${config.apiLoggerUrl}/api/logs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(logEntry)
      });

      if (!response.ok) {
        console.warn(`Failed to send log to API Logger: ${response.statusText}`);
      }
    } catch (error) {
      console.warn(`Error sending log to API Logger:`, error);
    }
  }

  /**
   * Get all logs for this workflow
   */
  getLogs(): LogEntry[] {
    return this.logs;
  }

  /**
   * Print summary of all logs
   */
  printSummary() {
    console.log(`\n========== ${this.workflowName} Summary ==========`);
    console.log(`Total API Calls: ${this.logs.length}`);
    console.log(`Successful: ${this.logs.filter(l => l.success).length}`);
    console.log(`Failed: ${this.logs.filter(l => !l.success).length}`);
    console.log(`Total Duration: ${this.logs.reduce((sum, l) => sum + l.duration, 0)}ms`);
    console.log('='.repeat(50));
  }
}
