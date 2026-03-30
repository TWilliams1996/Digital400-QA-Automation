import Ajv, { ErrorObject } from 'ajv';
import addFormats from 'ajv-formats';

/**
 * Schema Validator using Ajv
 * JSON Schema validation with detailed error reporting
 */

export interface ValidationResult {
  isValid: boolean;
  errors?: ErrorObject[] | Array<{ field?: string; error: string }>;
  message?: string;
}

/**
 * Initialize Ajv validator
 */
function createValidator(): Ajv {
  const ajv = new Ajv({
    allErrors: true,
    verbose: true,
    strict: false
  });
  
  // Add format validation (email, date-time, uri, etc.)
  addFormats(ajv);
  
  return ajv;
}

/**
 * Validate data against a JSON schema
 */
export function validateSchema(data: unknown, schema: object): ValidationResult {
  const ajv = createValidator();
  const validate = ajv.compile(schema);
  const isValid = validate(data);
  
  if (!isValid) {
    return {
      isValid: false,
      errors: validate.errors || [],
      message: ajv.errorsText(validate.errors)
    };
  }
  
  return {
    isValid: true,
    message: 'Schema validation passed'
  };
}

/**
 * Validate response structure
 */
export function validateResponseStructure(response: unknown, expectedStructure: Record<string, unknown>): ValidationResult {
  try {
    // Type guard to ensure response is an object
    if (typeof response !== 'object' || response === null) {
      return {
        isValid: false,
        message: 'Response is not an object'
      };
    }
    
    const responseObj = response as Record<string, unknown>;
    const missingFields: string[] = [];
    const typeErrors: string[] = [];
    
    // Check for required fields
    for (const [key, expectedValue] of Object.entries(expectedStructure)) {
      if (!(key in responseObj)) {
        missingFields.push(key);
        continue;
      }
      
      // Check type
      const expectedType = typeof expectedValue;
      const actualType = typeof responseObj[key];
      
      if (expectedType !== actualType && expectedValue !== null) {
        typeErrors.push(`${key}: expected ${expectedType}, got ${actualType}`);
      }
    }
    
    if (missingFields.length > 0 || typeErrors.length > 0) {
      return {
        isValid: false,
        errors: [...missingFields.map(f => ({ field: f, error: 'missing' })),
                 ...typeErrors.map(e => ({ error: e }))],
        message: `Validation failed: ${missingFields.length} missing fields, ${typeErrors.length} type errors`
      };
    }
    
    return {
      isValid: true,
      message: 'Response structure is valid'
    };
  } catch (error) {
    return {
      isValid: false,
      message: `Validation error: ${error instanceof Error ? error.message : String(error)}`
    };
  }
}

/**
 * Validate API error response
 */
export function validateErrorResponse(response: unknown): ValidationResult {
  const errorSchema = {
    type: 'object',
    required: ['error', 'message'],
    properties: {
      error: { type: 'string' },
      message: { type: 'string' },
      statusCode: { type: 'number' },
      details: { type: 'object' }
    }
  };
  
  return validateSchema(response, errorSchema);
}

/**
 * Validate date-time format (ISO 8601)
 */
export function validateDateTime(dateString: string): ValidationResult {
  const iso8601Regex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?$/;
  
  if (!iso8601Regex.test(dateString)) {
    return {
      isValid: false,
      message: `Invalid ISO 8601 format: ${dateString}`
    };
  }
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    return {
      isValid: false,
      message: `Invalid date: ${dateString}`
    };
  }
  
  return {
    isValid: true,
    message: 'Valid ISO 8601 date-time'
  };
}

/**
 * Validate token format
 */
export function validateToken(token: string, minLength: number = 32): ValidationResult {
  if (!token || token.length < minLength) {
    return {
      isValid: false,
      message: `Token must be at least ${minLength} characters`
    };
  }
  
  // Check if token contains only valid characters (alphanumeric + common special chars)
  const validTokenRegex = /^[A-Za-z0-9._-]+$/;
  if (!validTokenRegex.test(token)) {
    return {
      isValid: false,
      message: 'Token contains invalid characters'
    };
  }
  
  return {
    isValid: true,
    message: 'Token format is valid'
  };
}

/**
 * Validate HTTP headers
 */
export function validateHeaders(headers: Record<string, string>, required: string[]): ValidationResult {
  const missing = required.filter(header =>
    !Object.keys(headers).some(h => h.toLowerCase() === header.toLowerCase())
  );
  
  if (missing.length > 0) {
    return {
      isValid: false,
      errors: missing.map(h => ({ header: h, error: 'missing' })),
      message: `Missing required headers: ${missing.join(', ')}`
    };
  }
  
  return {
    isValid: true,
    message: 'All required headers present'
  };
}

/**
 * Validate response time
 */
export function validateResponseTime(responseTime: number, maxTime: number = 3000): ValidationResult {
  if (responseTime > maxTime) {
    return {
      isValid: false,
      message: `Response time ${responseTime}ms exceeds maximum ${maxTime}ms`
    };
  }
  
  return {
    isValid: true,
    message: `Response time ${responseTime}ms is acceptable`
  };
}

/**
 * Custom schema definitions for common API responses
 */
export const COMMON_SCHEMAS = {
  signInResponse: {
    type: 'object',
    required: ['accessToken', 'refreshToken', 'expiresIn'],
    properties: {
      accessToken: { type: 'string', minLength: 32 },
      refreshToken: { type: 'string', minLength: 32 },
      expiresIn: { type: 'number', minimum: 0 },
      tokenType: { type: 'string', enum: ['Bearer'] },
      user: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          email: { type: 'string', format: 'email' },
          name: { type: 'string' }
        }
      }
    }
  },
  
  errorResponse: {
    type: 'object',
    required: ['error', 'message'],
    properties: {
      error: { type: 'string' },
      message: { type: 'string' },
      statusCode: { type: 'number' },
      timestamp: { type: 'string', format: 'date-time' }
    }
  },
  
  paginatedResponse: {
    type: 'object',
    required: ['data', 'pagination'],
    properties: {
      data: { type: 'array' },
      pagination: {
        type: 'object',
        required: ['page', 'pageSize', 'total'],
        properties: {
          page: { type: 'number', minimum: 1 },
          pageSize: { type: 'number', minimum: 1 },
          total: { type: 'number', minimum: 0 },
          totalPages: { type: 'number', minimum: 0 }
        }
      }
    }
  }
};
