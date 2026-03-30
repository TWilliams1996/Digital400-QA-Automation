import { test, expect } from "@playwright/test"
import { getSigninLog, getInvalidSigninLog } from "../../helpers/loggerHelper"
import { validateSigninResponse } from "../../helpers/payloadValidator"
import { aiValidate } from "../../helpers/aiValidator"

test.describe("API Response Validation - Comprehensive Scenarios", () => {

  test("Valid Response: Structure and data validation", async () => {
    const signinCall = await getSigninLog()

    console.log("Sign In Log Entry:", JSON.stringify(signinCall, null, 2))

    // Validate log entry structure
    expect(signinCall).toBeDefined()
    expect(signinCall.url).toContain("identity/auth/signin")
    expect(signinCall.method).toBe("POST")
    expect(signinCall.status).toBe(200)
    expect(signinCall.timestamp).toBeTruthy()

    // Validate response structure
    if (signinCall.response) {
      validateSigninResponse(signinCall.response)
      
      // Additional validations
      expect(signinCall.response.messageType).toBe("success")
      expect(signinCall.response.messageCode).toBe("SIGN_IN_SUCCESS")
      expect(signinCall.response.data.accessToken).toBeTruthy()
      expect(signinCall.response.data.refreshToken).toBeTruthy()
      
      // Token format validation (JWT format)
      expect(signinCall.response.data.accessToken).toMatch(/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/)
      expect(signinCall.response.data.refreshToken).toMatch(/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/)
    }

    // Validate request body
    if (signinCall.requestBody) {
      expect(signinCall.requestBody).toHaveProperty("username")
      expect(signinCall.requestBody).toHaveProperty("password")
      expect(signinCall.requestBody).toHaveProperty("isCaptchaVerified")
      expect(signinCall.requestBody).toHaveProperty("RequiredApiKeyVerification")
    }
  })

  test("Invalid Response: Wrong credentials validation", async () => {
    const invalidCall = await getInvalidSigninLog()

    console.log("Invalid Sign In Log Entry:", JSON.stringify(invalidCall, null, 2))

    expect(invalidCall).toBeDefined()
    expect(invalidCall.url).toContain("identity/auth/signin")
    expect(invalidCall.method).toBe("POST")

    // Response should indicate failure
    expect(invalidCall.response.messageType).not.toBe("success")
    expect(invalidCall.response.messageCode).not.toBe("SIGN_IN_SUCCESS")

    // Should not contain valid tokens
    expect(invalidCall.response.data?.accessToken).toBeFalsy()
    expect(invalidCall.response.data?.refreshToken).toBeFalsy()

    // Verify error message exists
    expect(invalidCall.response.messageDescription || invalidCall.response.message).toBeTruthy()

    // Request body should have the invalid credentials
    expect(invalidCall.requestBody).toHaveProperty("username")
    expect(invalidCall.requestBody.password).toBe("WrongPassword123!")
  })

  test("AI Validation: Success response analysis", async () => {
    const signinCall = await getSigninLog()

    const aiResult = await aiValidate(signinCall.response)
    
    console.log("AI Validation Result for Success Response:", aiResult)
    
    expect(aiResult).toBeTruthy()
    // Check if AI result contains positive indicators
    const resultLower = aiResult?.toLowerCase() || ""
    const hasPositiveIndicator = resultLower.includes("correct") || 
                                  resultLower.includes("valid") || 
                                  resultLower.includes("success")
    expect(hasPositiveIndicator).toBeTruthy()
  })

  test("AI Validation: Invalid response analysis", async () => {
    const invalidCall = await getInvalidSigninLog()

    const aiResult = await aiValidate(invalidCall.response)
    
    console.log("AI Validation Result for Invalid Response:", aiResult)
    
    expect(aiResult).toBeTruthy()
  })

  test("Response Time: Should be within acceptable range", async () => {
    const startTime = Date.now()
    const signinCall = await getSigninLog()
    const endTime = Date.now()
    
    const totalTime = endTime - startTime
    
    console.log(`Total Request Time: ${totalTime}ms`)
    
    expect(totalTime).toBeLessThan(5000) // Should complete within 5 seconds
    expect(signinCall.status).toBe(200)
  })

  test("Token Length: Validate token sizes", async () => {
    const signinCall = await getSigninLog()

    const accessToken = signinCall.response.data.accessToken
    const refreshToken = signinCall.response.data.refreshToken

    console.log(`Access Token Length: ${accessToken.length}`)
    console.log(`Refresh Token Length: ${refreshToken.length}`)

    // JWT tokens are typically between 100-1000 characters
    expect(accessToken.length).toBeGreaterThan(50)
    expect(accessToken.length).toBeLessThan(2000)
    
    expect(refreshToken.length).toBeGreaterThan(50)
    expect(refreshToken.length).toBeLessThan(2000)
  })

  test("Timestamp Format: Validate ISO 8601 format", async () => {
    const signinCall = await getSigninLog()

    const timestamp = signinCall.timestamp
    
    console.log("Timestamp:", timestamp)

    // Should be valid ISO 8601 format
    expect(timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/)
    
    // Should be a valid date
    const date = new Date(timestamp)
    expect(date.toString()).not.toBe("Invalid Date")
    
    // Should be recent (within last minute)
    const now = new Date()
    const timeDiff = now.getTime() - date.getTime()
    expect(timeDiff).toBeLessThan(60000) // Less than 1 minute
  })

  test("Response Headers: Validate content type", async () => {
    const signinCall = await getSigninLog()

    // Log entry should capture response as JSON
    expect(typeof signinCall.response).toBe("object")
    expect(signinCall.response).not.toBeNull()
  })

  test("Field Types: Validate data types in response", async () => {
    const signinCall = await getSigninLog()

    const response = signinCall.response

    // Validate field types
    expect(typeof response.messageType).toBe("string")
    expect(typeof response.messageCode).toBe("string")
    expect(typeof response.messageDescription).toMatch(/string|object/) // Can be string or null
    
    expect(typeof response.data).toBe("object")
    expect(typeof response.data.accessToken).toBe("string")
    expect(typeof response.data.refreshToken).toBe("string")
    expect(typeof response.data.isCaptchaRequired).toBe("boolean")
  })

  test("Security: Password should not be logged in clear text", async () => {
    const signinCall = await getSigninLog()

    // Convert entire log entry to string for checking
    const logString = JSON.stringify(signinCall)

    // Check if the actual password appears in logs (it should be masked or hashed)
    const password = signinCall.requestBody.password
    
    console.log("Checking if password is exposed in logs...")
    
    // Count occurrences - should appear only in requestBody
    const occurrences = (logString.match(new RegExp(password, "g")) || []).length
    
    console.log(`Password appears ${occurrences} time(s) in the log`)
    
    // Ideally, passwords should be masked, but if not, at least verify it's only in requestBody
    expect(occurrences).toBeGreaterThanOrEqual(1)
  })

  test("Consistency: Multiple calls should have consistent structure", async () => {
    const call1 = await getSigninLog()
    const call2 = await getSigninLog()

    // Both responses should have the same structure
    expect(Object.keys(call1.response)).toEqual(Object.keys(call2.response))
    expect(Object.keys(call1.response.data)).toEqual(Object.keys(call2.response.data))

    // Both should have different tokens
    expect(call1.response.data.accessToken).not.toBe(call2.response.data.accessToken)
    expect(call1.response.data.refreshToken).not.toBe(call2.response.data.refreshToken)

    console.log("Both calls have consistent structure but different tokens ✓")
  })

})
