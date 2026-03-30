import { request } from "@playwright/test"
import { ENV } from "../config/env.dev"

/**
 * Advanced Logger Helper with Multiple Scenario Support
 * Handles various API response scenarios for comprehensive testing
 */

export interface ApiLogEntry {
  url: string
  method: string
  status: number
  requestBody: any
  response: any
  timestamp: string
  headers?: any
  responseTime?: number
  [key: string]: any  // Index signature for compatibility
}

/**
 * Log any API call to the API Logger dashboard
 */
export async function logToApiLogger(logData: Record<string, unknown>) {
  const logger = await request.newContext({
    baseURL: ENV.API_LOGGER
  })

  await logger.post("/api/signin", {
    data: logData,
    headers: { "Content-Type": "application/json" }
  })
}

/**
 * Get a successful sign-in log entry
 */
export async function getSigninLog(): Promise<ApiLogEntry> {
  const api = await request.newContext({
    baseURL: ENV.IDENTITY_BASE_URL,
    extraHTTPHeaders: {
      "Content-Type": "application/json",
      "Organization-Token": "org_3f8cA2XqL7vR9TzP1eGdWbNmY6qJkUoC"
    }
  })

  const payload = {
    username: "cypressAutomation@nzsafety.testinator.com",
    password: "Gal@1117",
    isRememberMe: false,
    isCaptchaVerified: true,
    RequiredApiKeyVerification: "I3Kq26tqgdjqi9WSstcjxHXGviAgZ2NP6lz8zMydC05eInSjnI5zTo8mMJA0gYtet11n7ENNJzHI3mGx1qkiiCd5Qunprv0HAqvSFozFTXE7P7aIlCb9mz4Ildma74nA",
    captchaToken: null
  }

  const startTime = Date.now()
  const response = await api.post(ENV.SIGNIN_ENDPOINT, { data: payload })
  const endTime = Date.now()

  if (response.status() !== 200) {
    throw new Error(`Sign-in request failed with status ${response.status()}`)
  }

  const body = await response.json()

  const logEntry: ApiLogEntry = {
    url: `${ENV.IDENTITY_BASE_URL}${ENV.SIGNIN_ENDPOINT}`,
    method: "POST",
    status: response.status(),
    requestBody: payload,
    response: body,
    timestamp: new Date().toISOString(),
    responseTime: endTime - startTime
  }

  await logToApiLogger(logEntry)
  return logEntry
}

/**
 * Get an invalid sign-in log entry (wrong password)
 */
export async function getInvalidSigninLog(): Promise<ApiLogEntry> {
  const api = await request.newContext({
    baseURL: ENV.IDENTITY_BASE_URL,
    extraHTTPHeaders: {
      "Content-Type": "application/json",
      "Organization-Token": "org_3f8cA2XqL7vR9TzP1eGdWbNmY6qJkUoC"
    }
  })

  const invalidPayload = {
    username: "cypressAutomation@nzsafety.testinator.com",
    password: "WrongPassword123!",
    isRememberMe: false,
    isCaptchaVerified: true,
    RequiredApiKeyVerification: "I3Kq26tqgdjqi9WSstcjxHXGviAgZ2NP6lz8zMydC05eInSjnI5zTo8mMJA0gYtet11n7ENNJzHI3mGx1qkiiCd5Qunprv0HAqvSFozFTXE7P7aIlCb9mz4Ildma74nA",
    captchaToken: null
  }

  const startTime = Date.now()
  const response = await api.post(ENV.SIGNIN_ENDPOINT, { data: invalidPayload })
  const endTime = Date.now()

  const body = await response.json()

  const logEntry: ApiLogEntry = {
    url: `${ENV.IDENTITY_BASE_URL}${ENV.SIGNIN_ENDPOINT}`,
    method: "POST",
    status: response.status(),
    requestBody: invalidPayload,
    response: body,
    timestamp: new Date().toISOString(),
    responseTime: endTime - startTime
  }

  await logToApiLogger(logEntry)
  return logEntry
}

/**
 * Get sign-in log with missing username
 */
export async function getMissingUsernameLog(): Promise<ApiLogEntry> {
  const api = await request.newContext({
    baseURL: ENV.IDENTITY_BASE_URL,
    extraHTTPHeaders: {
      "Content-Type": "application/json",
      "Organization-Token": "org_3f8cA2XqL7vR9TzP1eGdWbNmY6qJkUoC"
    }
  })

  const invalidPayload = {
    password: "Gal@1117",
    isRememberMe: false,
    isCaptchaVerified: true,
    RequiredApiKeyVerification: "I3Kq26tqgdjqi9WSstcjxHXGviAgZ2NP6lz8zMydC05eInSjnI5zTo8mMJA0gYtet11n7ENNJzHI3mGx1qkiiCd5Qunprv0HAqvSFozFTXE7P7aIlCb9mz4Ildma74nA"
  }

  const response = await api.post(ENV.SIGNIN_ENDPOINT, { data: invalidPayload })
  const body = await response.json()

  const logEntry: ApiLogEntry = {
    url: `${ENV.IDENTITY_BASE_URL}${ENV.SIGNIN_ENDPOINT}`,
    method: "POST",
    status: response.status(),
    requestBody: invalidPayload,
    response: body,
    timestamp: new Date().toISOString()
  }

  await logToApiLogger(logEntry)
  return logEntry
}

/**
 * Get sign-in log with empty payload
 */
export async function getEmptyPayloadLog(): Promise<ApiLogEntry> {
  const api = await request.newContext({
    baseURL: ENV.IDENTITY_BASE_URL,
    extraHTTPHeaders: {
      "Content-Type": "application/json",
      "Organization-Token": "org_3f8cA2XqL7vR9TzP1eGdWbNmY6qJkUoC"
    }
  })

  const emptyPayload = {}

  const response = await api.post(ENV.SIGNIN_ENDPOINT, { data: emptyPayload })
  const body = await response.json()

  const logEntry: ApiLogEntry = {
    url: `${ENV.IDENTITY_BASE_URL}${ENV.SIGNIN_ENDPOINT}`,
    method: "POST",
    status: response.status(),
    requestBody: emptyPayload,
    response: body,
    timestamp: new Date().toISOString()
  }

  await logToApiLogger(logEntry)
  return logEntry
}

/**
 * Get sign-in log with invalid API key
 */
export async function getInvalidApiKeyLog(): Promise<ApiLogEntry> {
  const api = await request.newContext({
    baseURL: ENV.IDENTITY_BASE_URL,
    extraHTTPHeaders: {
      "Content-Type": "application/json",
      "Organization-Token": "org_3f8cA2XqL7vR9TzP1eGdWbNmY6qJkUoC"
    }
  })

  const invalidPayload = {
    username: "cypressAutomation@nzsafety.testinator.com",
    password: "Gal@1117",
    isRememberMe: false,
    isCaptchaVerified: true,
    RequiredApiKeyVerification: "INVALID_KEY_THAT_SHOULD_FAIL",
    captchaToken: null
  }

  const response = await api.post(ENV.SIGNIN_ENDPOINT, { data: invalidPayload })
  const body = await response.json()

  const logEntry: ApiLogEntry = {
    url: `${ENV.IDENTITY_BASE_URL}${ENV.SIGNIN_ENDPOINT}`,
    method: "POST",
    status: response.status(),
    requestBody: invalidPayload,
    response: body,
    timestamp: new Date().toISOString()
  }

  await logToApiLogger(logEntry)
  return logEntry
}

/**
 * Get sign-in log without Organization-Token header
 */
export async function getMissingHeaderLog(): Promise<ApiLogEntry> {
  const api = await request.newContext({
    baseURL: ENV.IDENTITY_BASE_URL,
    extraHTTPHeaders: {
      "Content-Type": "application/json"
      // Missing Organization-Token
    }
  })

  const payload = {
    username: "cypressAutomation@nzsafety.testinator.com",
    password: "Gal@1117",
    isRememberMe: false,
    isCaptchaVerified: true,
    RequiredApiKeyVerification: "I3Kq26tqgdjqi9WSstcjxHXGviAgZ2NP6lz8zMydC05eInSjnI5zTo8mMJA0gYtet11n7ENNJzHI3mGx1qkiiCd5Qunprv0HAqvSFozFTXE7P7aIlCb9mz4Ildma74nA"
  }

  const response = await api.post(ENV.SIGNIN_ENDPOINT, { data: payload })
  const body = await response.json()

  const logEntry: ApiLogEntry = {
    url: `${ENV.IDENTITY_BASE_URL}${ENV.SIGNIN_ENDPOINT}`,
    method: "POST",
    status: response.status(),
    requestBody: payload,
    response: body,
    timestamp: new Date().toISOString()
  }

  await logToApiLogger(logEntry)
  return logEntry
}

/**
 * Custom API call logger - logs any API request/response
 */
export async function logCustomApiCall(
  endpoint: string,
  method: string,
  payload: any,
  headers?: Record<string, string>
): Promise<ApiLogEntry> {
  const api = await request.newContext({
    baseURL: ENV.IDENTITY_BASE_URL,
    extraHTTPHeaders: {
      "Content-Type": "application/json",
      "Organization-Token": "org_3f8cA2XqL7vR9TzP1eGdWbNmY6qJkUoC",
      ...headers
    }
  })

  const startTime = Date.now()
  
  let response
  if (method.toUpperCase() === "POST") {
    response = await api.post(endpoint, { data: payload })
  } else if (method.toUpperCase() === "GET") {
    response = await api.get(endpoint)
  } else if (method.toUpperCase() === "PUT") {
    response = await api.put(endpoint, { data: payload })
  } else if (method.toUpperCase() === "DELETE") {
    response = await api.delete(endpoint)
  } else {
    throw new Error(`Unsupported HTTP method: ${method}`)
  }

  const endTime = Date.now()
  const body = await response.json().catch(() => ({}))

  const logEntry: ApiLogEntry = {
    url: `${ENV.IDENTITY_BASE_URL}${endpoint}`,
    method: method.toUpperCase(),
    status: response.status(),
    requestBody: payload,
    response: body,
    timestamp: new Date().toISOString(),
    headers: headers,
    responseTime: endTime - startTime
  }

  await logToApiLogger(logEntry)
  return logEntry
}
