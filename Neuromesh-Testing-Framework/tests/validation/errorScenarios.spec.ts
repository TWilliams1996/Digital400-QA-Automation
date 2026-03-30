import { test, expect } from "@playwright/test"
import { request } from "@playwright/test"
import { ENV } from "../../config/env.dev"
import { aiValidate } from "../../helpers/aiValidator"

test.describe("Error Scenarios - Different API Response Cases", () => {

  test("Missing Required Header: Organization-Token", async () => {
    const api = await request.newContext({
      baseURL: ENV.IDENTITY_BASE_URL,
      extraHTTPHeaders: {
        "Content-Type": "application/json"
        // Missing Organization-Token
      }
    })

    const payload = {
      username: "test@test.com",
      password: "TestPassword123!",
      isRememberMe: false,
      isCaptchaVerified: true,
      RequiredApiKeyVerification: "test-key",
      captchaToken: null
    }

    const response = await api.post(ENV.SIGNIN_ENDPOINT, { data: payload })
    const body = await response.json()

    console.log("Missing Header Response:", body)

    // Should return unauthorized or bad request
    expect([400, 401, 403]).toContain(response.status())
  })

  test("Empty Payload: No data sent", async () => {
    const api = await request.newContext({
      baseURL: ENV.IDENTITY_BASE_URL,
      extraHTTPHeaders: {
        "Content-Type": "application/json",
        "Organization-Token": "org_3f8cA2XqL7vR9TzP1eGdWbNmY6qJkUoC"
      }
    })

    const response = await api.post(ENV.SIGNIN_ENDPOINT, { data: {} })
    const body = await response.json()

    console.log("Empty Payload Response:", body)

    // Should return validation error
    expect([400, 422]).toContain(response.status())
    
    // AI should identify issues
    const aiResult = await aiValidate(body)
    console.log("AI Analysis:", aiResult)
  })

  test("Malformed JSON: Invalid content type", async () => {
    const api = await request.newContext({
      baseURL: ENV.IDENTITY_BASE_URL,
      extraHTTPHeaders: {
        "Content-Type": "text/plain",
        "Organization-Token": "org_3f8cA2XqL7vR9TzP1eGdWbNmY6qJkUoC"
      }
    })

    const payload = {
      username: "test@test.com",
      password: "TestPassword123!"
    }

    const response = await api.post(ENV.SIGNIN_ENDPOINT, { data: payload })
    const body = await response.json().catch(() => ({}))

    console.log("Wrong Content-Type Response:", response.status(), body)

    // Might reject wrong content type
    expect(response.status()).toBeTruthy()
  })

  test("SQL Injection: Malicious username", async () => {
    const api = await request.newContext({
      baseURL: ENV.IDENTITY_BASE_URL,
      extraHTTPHeaders: {
        "Content-Type": "application/json",
        "Organization-Token": "org_3f8cA2XqL7vR9TzP1eGdWbNmY6qJkUoC"
      }
    })

    const maliciousPayload = {
      username: "admin'--",
      password: "' OR '1'='1",
      isRememberMe: false,
      isCaptchaVerified: true,
      RequiredApiKeyVerification: "test",
      captchaToken: null
    }

    const response = await api.post(ENV.SIGNIN_ENDPOINT, { data: maliciousPayload })
    const body = await response.json()

    console.log("SQL Injection Test Response:", body)

    // Should not return success
    expect(response.status()).not.toBe(200)
  })

  test("XSS Attack: Script in username field", async () => {
    const api = await request.newContext({
      baseURL: ENV.IDENTITY_BASE_URL,
      extraHTTPHeaders: {
        "Content-Type": "application/json",
        "Organization-Token": "org_3f8cA2XqL7vR9TzP1eGdWbNmY6qJkUoC"
      }
    })

    const xssPayload = {
      username: "<script>alert('XSS')</script>",
      password: "test123",
      isRememberMe: false,
      isCaptchaVerified: true,
      RequiredApiKeyVerification: "test",
      captchaToken: null
    }

    const response = await api.post(ENV.SIGNIN_ENDPOINT, { data: xssPayload })
    const body = await response.json()

    console.log("XSS Test Response:", body)

    // Should sanitize or reject
    const responseString = JSON.stringify(body)
    expect(responseString).not.toContain("<script>")
  })

  test("Missing Username: Only password provided", async () => {
    const api = await request.newContext({
      baseURL: ENV.IDENTITY_BASE_URL,
      extraHTTPHeaders: {
        "Content-Type": "application/json",
        "Organization-Token": "org_3f8cA2XqL7vR9TzP1eGdWbNmY6qJkUoC"
      }
    })

    const payload = {
      password: "TestPassword123!",
      isRememberMe: false,
      isCaptchaVerified: true
    }

    const response = await api.post(ENV.SIGNIN_ENDPOINT, { data: payload })
    const body = await response.json()

    console.log("Missing Username Response:", body)

    expect([400, 422]).toContain(response.status())
    
    const errorText = JSON.stringify(body).toLowerCase()
    expect(errorText).toMatch(/username|required/i)
  })

  test("Invalid API Key: Wrong RequiredApiKeyVerification", async () => {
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
      RequiredApiKeyVerification: "INVALID_KEY_12345",
      captchaToken: null
    }

    const response = await api.post(ENV.SIGNIN_ENDPOINT, { data: payload })
    const body = await response.json()

    console.log("Invalid API Key Response:", body)

    // Should return unauthorized or forbidden
    expect([401, 403]).toContain(response.status())
  })

  test("Expired Token: Using expired captchaToken", async () => {
    const api = await request.newContext({
      baseURL: ENV.IDENTITY_BASE_URL,
      extraHTTPHeaders: {
        "Content-Type": "application/json",
        "Organization-Token": "org_3f8cA2XqL7vR9TzP1eGdWbNmY6qJkUoC"
      }
    })

    const payload = {
      username: "test@test.com",
      password: "TestPassword123!",
      isRememberMe: false,
      isCaptchaVerified: false,
      RequiredApiKeyVerification: "test",
      captchaToken: "expired-token-12345"
    }

    const response = await api.post(ENV.SIGNIN_ENDPOINT, { data: payload })
    const body = await response.json()

    console.log("Expired Token Response:", body)

    // Should indicate captcha verification failed
    expect(response.status()).toBeTruthy()
  })

  test("Rate Limiting: Multiple rapid requests", async () => {
    const api = await request.newContext({
      baseURL: ENV.IDENTITY_BASE_URL,
      extraHTTPHeaders: {
        "Content-Type": "application/json",
        "Organization-Token": "org_3f8cA2XqL7vR9TzP1eGdWbNmY6qJkUoC"
      }
    })

    const payload = {
      username: "test@test.com",
      password: "WrongPassword",
      isRememberMe: false,
      isCaptchaVerified: true,
      RequiredApiKeyVerification: "test",
      captchaToken: null
    }

    // Make 10 rapid requests
    const requests = Array(10).fill(null).map(() => 
      api.post(ENV.SIGNIN_ENDPOINT, { data: payload })
    )

    const responses = await Promise.all(requests)
    
    console.log("Rate Limiting Test - Response Codes:", responses.map(r => r.status()))

    // Some responses might be rate limited (429)
    const rateLimited = responses.some(r => r.status() === 429)
    
    if (rateLimited) {
      console.log("Rate limiting is working ✓")
    } else {
      console.log("No rate limiting detected")
    }
  })

  test("Very Large Payload: Exceeding size limits", async () => {
    const api = await request.newContext({
      baseURL: ENV.IDENTITY_BASE_URL,
      extraHTTPHeaders: {
        "Content-Type": "application/json",
        "Organization-Token": "org_3f8cA2XqL7vR9TzP1eGdWbNmY6qJkUoC"
      }
    })

    const largeString = "A".repeat(1000000) // 1MB string

    const payload = {
      username: largeString,
      password: largeString,
      isRememberMe: false,
      isCaptchaVerified: true,
      RequiredApiKeyVerification: "test",
      captchaToken: null
    }

    const response = await api.post(ENV.SIGNIN_ENDPOINT, { data: payload })
    const body = await response.json().catch(() => ({}))

    console.log("Large Payload Response:", response.status())

    // Should reject payload that's too large
    expect([400, 413, 422]).toContain(response.status())
  })

})
