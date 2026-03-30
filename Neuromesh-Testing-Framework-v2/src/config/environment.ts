import * as dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

/**
 * Environment Configuration
 * Centralized configuration for all environment variables
 */
export const ENV = {
  // API Endpoints
  BASE_URL: process.env.BASE_URL,
  IDENTITY_BASE_URL: process.env.IDENTITY_BASE_URL,
  API_LOGGER: process.env.API_LOGGER,
  
  // Azure OpenAI Configuration
  AZURE_OPENAI: {
    API_KEY: process.env.AZURE_OPENAI_API_KEY,
    ENDPOINT: process.env.AZURE_OPENAI_ENDPOINT,
    API_VERSION: process.env.AZURE_OPENAI_API_VERSION,
    DEPLOYMENT_NAME: process.env.AZURE_OPENAI_DEPLOYMENT_NAME,
  },
  
  // Test Configuration
  TEST_TIMEOUT: parseInt(process.env.TEST_TIMEOUT || '30000'),
  PARALLEL_WORKERS: parseInt(process.env.PARALLEL_WORKERS || '4'),
  RETRIES: parseInt(process.env.RETRIES || '2'),
  
  // Dashboard Configuration
  DASHBOARD_PORT: parseInt(process.env.DASHBOARD_PORT || '3000'),
  ENABLE_DASHBOARD: process.env.ENABLE_DASHBOARD === 'true',
  
  // Organization Token
  ORGANIZATION_TOKEN: process.env.ORGANIZATION_TOKEN,
  
  // Test Credentials (should be in environment, not hardcoded)
  TEST_USER: {
    EMAIL: process.env.TEST_USER_EMAIL,
    USERNAME: process.env.TEST_USERNAME,
    PASSWORD: process.env.TEST_PASSWORD
  }
};

/**
 * Validate required environment variables
 */
export function validateEnv(): void {
  const required = [
    'BASE_URL',
    'IDENTITY_BASE_URL',
    'AZURE_OPENAI_API_KEY',
    'AZURE_OPENAI_ENDPOINT'
  ];
  
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.warn(`⚠️  Warning: Missing environment variables: ${missing.join(', ')}`);
    console.warn('Please check your .env file. Use .env.example as a template.');
  }
}

// Validate on import
validateEnv();
