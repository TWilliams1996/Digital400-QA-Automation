import { test, expect } from "@playwright/test"
import { createIdentityApiContext } from "../../helpers/apiClient"
import { validateSigninResponse } from "../../helpers/payloadValidator"
import { aiValidate } from "../../helpers/aiValidator"
import signinPayload from "../../data/signinPayload.json"
import { ENV } from "../../config/env.dev"

test.describe("Sign In API Tests", () => {

 test("Successful sign in returns access token", async () => {

  const api = await createIdentityApiContext()

  const response = await api.post(
   ENV.SIGNIN_ENDPOINT,
   { data: signinPayload }
  )

  expect(response.status()).toBe(200)

  const body = await response.json()

  console.log("Sign In Response:", JSON.stringify(body, null, 2))

  // Validate response structure
  expect(body).toHaveProperty("messageType", "success")
  expect(body).toHaveProperty("messageCode", "SIGN_IN_SUCCESS")
  expect(body).toHaveProperty("data")
  expect(body.data).toHaveProperty("accessToken")
  expect(body.data).toHaveProperty("refreshToken")
  expect(body.data.accessToken).toBeTruthy()
  expect(body.data.refreshToken).toBeTruthy()

  // Validate response against JSON schema
  validateSigninResponse(body)

 })

 test("Sign in response contains valid JWT token", async () => {

  const api = await createIdentityApiContext()

  const response = await api.post(
   ENV.SIGNIN_ENDPOINT,
   { data: signinPayload }
  )

  expect(response.status()).toBe(200)

  const body = await response.json()
  const token = body.data.accessToken

  // JWT should have 3 parts separated by dots
  const parts = token.split(".")
  expect(parts).toHaveLength(3)

  // Decode and verify payload contains expected claims
  const payload = JSON.parse(Buffer.from(parts[1], "base64").toString())
  expect(payload).toHaveProperty("email")
  expect(payload).toHaveProperty("role")
  expect(payload.email).toBe(signinPayload.username)

 })

 test("Sign in with invalid credentials fails", async () => {

  const api = await createIdentityApiContext()

  const invalidPayload = {
   ...signinPayload,
   password: "WrongPassword123!"
  }

  const response = await api.post(
   ENV.SIGNIN_ENDPOINT,
   { data: invalidPayload }
  )

  const body = await response.json()

  expect(body.messageType).not.toBe("success")

 })

 test("AI validates sign in response", async () => {

  const api = await createIdentityApiContext()

  const response = await api.post(
   ENV.SIGNIN_ENDPOINT,
   { data: signinPayload }
  )

  expect(response.status()).toBe(200)

  const body = await response.json()

  const aiResult = await aiValidate(body)

  console.log("AI Validation Result:", aiResult)

  expect(aiResult).toBeDefined()
  expect(aiResult).not.toContain("invalid")
  expect(aiResult).not.toContain("missing")

 })

})
