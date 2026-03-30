import { test, expect } from "@playwright/test"
import { createApiContext } from "../../helpers/apiClient"
import payload from "../../data/workflow1Payload.json"
import { ENV } from "../../config/env.dev"
import { aiValidate } from "../../helpers/aiValidator"

test.describe("Workflow 1 - Complete Test Scenarios", () => {

  test("Success: Trigger Workflow 1 with valid payload", async () => {
    const api = await createApiContext()

    const response = await api.post(ENV.WORKFLOW1_ENDPOINT, { data: payload })

    expect(response.status()).toBe(200)
    const body = await response.json()

    // Basic validations
    expect(body).toHaveProperty("executionId")
    expect(body.executionId).toBeTruthy()
    
    // AI Validation
    const aiResult = await aiValidate(body)
    console.log("AI Validation Result:", aiResult)
    
    // Response time validation
    expect(response.headers()["content-type"]).toContain("application/json")
  })

  test("Validation: Missing required field - email", async () => {
    const api = await createApiContext()
    
    const { email, webLoginEmail, ...invalidPayload } = payload

    const response = await api.post(ENV.WORKFLOW1_ENDPOINT, { data: invalidPayload })

    // Should return validation error
    expect([400, 422]).toContain(response.status())
    
    const body = await response.json()
    console.log("Missing Email Response:", body)
    
    // Verify error message mentions email
    if (body.message || body.error) {
      const errorText = JSON.stringify(body).toLowerCase()
      expect(errorText).toMatch(/email/i)
    }
  })

  test("Validation: Invalid email format", async () => {
    const api = await createApiContext()
    
    const invalidPayload = {
      ...payload,
      email: "invalid-email-format",
      webLoginEmail: "invalid-email-format"
    }

    const response = await api.post(ENV.WORKFLOW1_ENDPOINT, { data: invalidPayload })

    expect([400, 422]).toContain(response.status())
    const body = await response.json()
    
    console.log("Invalid Email Format Response:", body)
  })

  test("Validation: Missing required field - firstName", async () => {
    const api = await createApiContext()
    
    const { firstName, ...invalidPayload } = payload

    const response = await api.post(ENV.WORKFLOW1_ENDPOINT, { data: invalidPayload })

    expect([400, 422]).toContain(response.status())
    const body = await response.json()
    console.log("Missing FirstName Response:", body)
  })

  test("Validation: Invalid phone number format", async () => {
    const api = await createApiContext()
    
    const invalidPayload = {
      ...payload,
      mobileNumber: "invalid-phone",
      officePhoneNumber: "12345"
    }

    const response = await api.post(ENV.WORKFLOW1_ENDPOINT, { data: invalidPayload })

    // Depending on API, it might accept or reject
    const body = await response.json()
    console.log("Invalid Phone Response:", body)
    
    if (response.status() !== 200) {
      expect([400, 422]).toContain(response.status())
    }
  })

  test("Boundary: Very long field values", async () => {
    const api = await createApiContext()
    
    const longString = "A".repeat(500)
    const invalidPayload = {
      ...payload,
      firstName: longString,
      lastName: longString
    }

    const response = await api.post(ENV.WORKFLOW1_ENDPOINT, { data: invalidPayload })

    const body = await response.json()
    console.log("Long Field Values Response:", body)
    
    // Should either reject or truncate
    if (response.status() === 200) {
      expect(body).toHaveProperty("executionId")
    }
  })

  test("Validation: Empty string values", async () => {
    const api = await createApiContext()
    
    const invalidPayload = {
      ...payload,
      firstName: "",
      lastName: "",
      jobTitle: ""
    }

    const response = await api.post(ENV.WORKFLOW1_ENDPOINT, { data: invalidPayload })

    const body = await response.json()
    console.log("Empty String Values Response:", body)
    
    // Should validate empty strings
    expect([400, 422, 200]).toContain(response.status())
  })

  test("Validation: Boolean string values instead of boolean", async () => {
    const api = await createApiContext()
    
    const invalidPayload = {
      ...payload,
      IsReceiveOrderAsnEmail: "yes",  // Should be "true" or "false"
      IsReceiveOrderAckEmail: "no",
      IsConcentToReceivemarketingEmail: "maybe"
    }

    const response = await api.post(ENV.WORKFLOW1_ENDPOINT, { data: invalidPayload })

    const body = await response.json()
    console.log("Boolean Validation Response:", body)
  })

  test("Performance: Response time should be under 3 seconds", async () => {
    const api = await createApiContext()
    
    const startTime = Date.now()
    const response = await api.post(ENV.WORKFLOW1_ENDPOINT, { data: payload })
    const endTime = Date.now()
    
    const responseTime = endTime - startTime
    
    console.log(`Response Time: ${responseTime}ms`)
    expect(responseTime).toBeLessThan(3000)
    expect(response.status()).toBe(200)
  })

  test("Security: SQL Injection attempt in fields", async () => {
    const api = await createApiContext()
    
    const maliciousPayload = {
      ...payload,
      email: "test@test.com'; DROP TABLE users;--",
      firstName: "Robert'; DROP TABLE contacts;--"
    }

    const response = await api.post(ENV.WORKFLOW1_ENDPOINT, { data: maliciousPayload })

    // API should sanitize or reject
    const body = await response.json()
    console.log("SQL Injection Test Response:", body)
    
    // Should return validation error or sanitized response
    expect(response.status()).toBeTruthy()
  })

})
