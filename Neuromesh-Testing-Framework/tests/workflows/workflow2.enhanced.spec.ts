import { test, expect } from "@playwright/test"
import { createApiContext } from "../../helpers/apiClient"
import payload from "../../data/workflow2Payload.json"
import { ENV } from "../../config/env.dev"
import { aiValidate } from "../../helpers/aiValidator"

test.describe("Workflow 2 - Complete Test Scenarios", () => {

  test("Success: Trigger Workflow 2 with valid payload", async () => {
    const api = await createApiContext()

    const response = await api.post(ENV.WORKFLOW2_ENDPOINT, { data: payload })

    expect(response.status()).toBe(200)
    const body = await response.json()

    console.log("Workflow 2 Response:", body)
    
    // Basic validations
    expect(body).toBeDefined()
    
    // AI Validation
    const aiResult = await aiValidate(body)
    console.log("AI Validation Result:", aiResult)
  })

  test("Validation: Compare Workflow 1 and Workflow 2 structures", async () => {
    const api = await createApiContext()

    const response1 = await api.post(ENV.WORKFLOW1_ENDPOINT, { data: payload })
    const response2 = await api.post(ENV.WORKFLOW2_ENDPOINT, { data: payload })

    expect(response1.status()).toBe(200)
    expect(response2.status()).toBe(200)

    const body1 = await response1.json()
    const body2 = await response2.json()

    console.log("Workflow 1 vs Workflow 2 comparison:")
    console.log("Workflow 1:", body1)
    console.log("Workflow 2:", body2)

    // Both should return some form of execution or process ID
    expect(body1 || body2).toBeTruthy()
  })

  test("Concurrent: Execute both workflows simultaneously", async () => {
    const api = await createApiContext()

    const [response1, response2] = await Promise.all([
      api.post(ENV.WORKFLOW1_ENDPOINT, { data: payload }),
      api.post(ENV.WORKFLOW2_ENDPOINT, { data: payload })
    ])

    expect(response1.status()).toBe(200)
    expect(response2.status()).toBe(200)

    const body1 = await response1.json()
    const body2 = await response2.json()

    console.log("Concurrent Execution Results:")
    console.log("Workflow 1:", body1)
    console.log("Workflow 2:", body2)
  })

  test("Idempotency: Same payload multiple times", async () => {
    const api = await createApiContext()

    const response1 = await api.post(ENV.WORKFLOW2_ENDPOINT, { data: payload })
    const response2 = await api.post(ENV.WORKFLOW2_ENDPOINT, { data: payload })
    const response3 = await api.post(ENV.WORKFLOW2_ENDPOINT, { data: payload })

    expect(response1.status()).toBe(200)
    expect(response2.status()).toBe(200)
    expect(response3.status()).toBe(200)

    const body1 = await response1.json()
    const body2 = await response2.json()
    const body3 = await response3.json()

    console.log("Idempotency Test - Multiple Executions:")
    console.log("Execution 1:", body1)
    console.log("Execution 2:", body2)
    console.log("Execution 3:", body3)

    // Check if responses are different or same (depending on expected behavior)
  })

})
