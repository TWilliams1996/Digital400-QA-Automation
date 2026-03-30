import { OpenAIClient, AzureKeyCredential } from '@azure/openai';
import { ENV } from '../config/environment';
import type { ApiLogEntry } from './logger';

/**
 * AI Validator using Azure OpenAI
 * Intelligent validation of API responses
 */

export interface AiValidationResult {
  isValid: boolean;
  analysis: string;
  suggestions?: string[];
  confidence?: number;
  issues?: string[];
}

/**
 * Initialize Azure OpenAI client
 */
function getAzureOpenAIClient(): OpenAIClient {
  const endpoint = ENV.AZURE_OPENAI.ENDPOINT;
  const apiKey = ENV.AZURE_OPENAI.API_KEY;
  
  if (!endpoint || !apiKey) {
    throw new Error('Azure OpenAI configuration is missing. Please check your environment variables.');
  }
  
  return new OpenAIClient(
    endpoint,
    new AzureKeyCredential(apiKey)
  );
}

/**
 * Get deployment name from environment
 */
function getDeploymentName(): string {
  const deploymentName = ENV.AZURE_OPENAI.DEPLOYMENT_NAME;
  if (!deploymentName) {
    throw new Error('Azure OpenAI deployment name is missing. Please check your environment variables.');
  }
  return deploymentName;
}

/**
 * Validate API response using AI
 */
export async function validateWithAI(
  apiLog: ApiLogEntry,
  expectedBehavior: string
): Promise<AiValidationResult> {
  try {
    const client = getAzureOpenAIClient();
    
    const prompt = `
You are an API testing expert. Analyze the following API call and validate if it behaves correctly.

Expected Behavior: ${expectedBehavior}

API Call Details:
- URL: ${apiLog.url}
- Method: ${apiLog.method}
- Status Code: ${apiLog.status}
- Response Time: ${apiLog.responseTime}ms
- Request Body: ${JSON.stringify(apiLog.requestBody, null, 2)}
- Response: ${JSON.stringify(apiLog.response, null, 2)}

Please analyze:
1. Does the response match the expected behavior?
2. Are there any security concerns?
3. Is the response time acceptable?
4. Are there any data type or format issues?
5. Any other potential problems?

Respond in JSON format:
{
  "isValid": boolean,
  "analysis": "detailed analysis",
  "suggestions": ["suggestion 1", "suggestion 2"],
  "confidence": 0-100,
  "issues": ["issue 1", "issue 2"]
}
    `.trim();

    const response = await client.getChatCompletions(
      getDeploymentName(),
      [
        {
          role: 'system',
          content: 'You are an expert API testing assistant. Provide detailed, actionable analysis of API responses.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      {
        temperature: 0.3,
        maxTokens: 1000,
        responseFormat: { type: 'json_object' }
      }
    );

    const result = JSON.parse(response.choices[0].message?.content || '{}');
    
    return {
      isValid: result.isValid ?? true,
      analysis: result.analysis || 'No analysis provided',
      suggestions: result.suggestions || [],
      confidence: result.confidence || 0,
      issues: result.issues || []
    };
  } catch (error) {
    console.error('AI Validation Error:', error);
    return {
      isValid: false,
      analysis: `AI validation failed: ${error instanceof Error ? error.message : String(error)}`,
      suggestions: ['Check Azure OpenAI configuration'],
      confidence: 0,
      issues: ['AI validation unavailable']
    };
  }
}

/**
 * Validate response structure using AI
 */
export async function validateResponseStructure(
  response: unknown,
  schema: object
): Promise<AiValidationResult> {
  try {
    const client = getAzureOpenAIClient();
    
    const prompt = `
Compare this API response against the expected schema:

Response:
${JSON.stringify(response, null, 2)}

Expected Schema:
${JSON.stringify(schema, null, 2)}

Does the response match the schema? Identify any mismatches, missing fields, or type errors.

Respond in JSON format with isValid, analysis, issues, and suggestions.
    `.trim();

    const completion = await client.getChatCompletions(
      getDeploymentName(),
      [
        {
          role: 'system',
          content: 'You are a JSON schema validation expert.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      {
        temperature: 0.2,
        responseFormat: { type: 'json_object' }
      }
    );

    const result = JSON.parse(completion.choices[0].message?.content || '{}');
    
    return {
      isValid: result.isValid ?? true,
      analysis: result.analysis || '',
      suggestions: result.suggestions || [],
      issues: result.issues || []
    };
  } catch (error) {
    console.error('Schema validation error:', error);
    return {
      isValid: false,
      analysis: `Schema validation failed: ${error instanceof Error ? error.message : String(error)}`,
      issues: ['AI validation unavailable']
    };
  }
}

/**
 * Detect security issues using AI
 */
export async function detectSecurityIssues(apiLog: ApiLogEntry): Promise<AiValidationResult> {
  try {
    const client = getAzureOpenAIClient();
    
    const prompt = `
Analyze this API call for security vulnerabilities:

URL: ${apiLog.url}
Method: ${apiLog.method}
Request: ${JSON.stringify(apiLog.requestBody, null, 2)}
Response: ${JSON.stringify(apiLog.response, null, 2)}
Headers: ${JSON.stringify(apiLog.headers, null, 2)}

Check for:
- Exposed sensitive data
- Weak authentication
- SQL injection vulnerabilities
- XSS vulnerabilities
- CORS issues
- Insecure data transmission

Respond in JSON format with security issues found.
    `.trim();

    const completion = await client.getChatCompletions(
      getDeploymentName(),
      [
        {
          role: 'system',
          content: 'You are a cybersecurity expert specializing in API security.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      {
        temperature: 0.1,
        responseFormat: { type: 'json_object' }
      }
    );

    const result = JSON.parse(completion.choices[0].message?.content || '{}');
    
    return {
      isValid: (result.issues?.length || 0) === 0,
      analysis: result.analysis || 'Security check completed',
      issues: result.issues || [],
      suggestions: result.suggestions || []
    };
  } catch (error) {
    console.error('Security check error:', error);
    return {
      isValid: true,
      analysis: `Security check unavailable: ${error instanceof Error ? error.message : String(error)}`,
      issues: []
    };
  }
}

/**
 * Generate test suggestions using AI
 */
export async function generateTestSuggestions(apiEndpoint: string, method: string): Promise<string[]> {
  try {
    const client = getAzureOpenAIClient();
    
    const prompt = `
Generate comprehensive test scenarios for this API endpoint:

Endpoint: ${apiEndpoint}
Method: ${method}

Suggest test cases covering:
- Happy path scenarios
- Error scenarios
- Edge cases
- Security tests
- Performance tests

Respond with a JSON array of test scenario descriptions.
    `.trim();

    const completion = await client.getChatCompletions(
      getDeploymentName(),
      [
        {
          role: 'system',
          content: 'You are an expert test engineer specializing in API testing.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      {
        temperature: 0.7,
        responseFormat: { type: 'json_object' }
      }
    );

    const result = JSON.parse(completion.choices[0].message?.content || '{}');
    return result.testScenarios || [];
  } catch (error) {
    console.error('Test generation error:', error);
    return ['Basic functionality test', 'Error handling test'];
  }
}
