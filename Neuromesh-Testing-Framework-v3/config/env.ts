/**
 * Environment Configuration
 * Centralized configuration for all API endpoints and authentication
 */

export const config = {
  // API Base URLs
  identityBaseUrl: 'https://aca-identitybe-aue-test.ashysand-bb4e2222.australiaeast.azurecontainerapps.io',
  shopBaseUrl: 'https://aca-shopnxbe-aue-test.ashysand-bb4e2222.australiaeast.azurecontainerapps.io',
  
  // API Logger
  apiLoggerUrl: 'https://apilogger-digitalhub.azurewebsites.net/',
  
  // Headers
  organizationToken: 'org_3f8cA2XqL7vR9TzP1eGdWbNmY6qJkUoC',
  
  // Timeouts
  defaultTimeout: 30000,
  
  // Test Environment
  environment: process.env.NODE_ENV || 'test'
};

export default config;
