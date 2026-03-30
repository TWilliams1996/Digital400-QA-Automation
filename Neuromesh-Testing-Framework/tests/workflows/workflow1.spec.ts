import { test, expect } from "@playwright/test"
import { createApiContext } from "../../helpers/apiClient"
import payload from "../../data/workflow1Payload.json"
import { ENV } from "../../config/env.dev"

test("Trigger Workflow 1", async () => {

 const api = await createApiContext()

 const response = await api.post(
  ENV.WORKFLOW1_ENDPOINT,
  { data: payload }
 )

 expect(response.status()).toBe(200)

 const body = await response.json()

 console.log(body)

 expect(body).toHaveProperty("executionId")

})