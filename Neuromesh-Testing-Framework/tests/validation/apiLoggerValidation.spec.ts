import { test, expect } from "@playwright/test"
import { getSigninLog, getInvalidSigninLog } from "../../helpers/loggerHelper"
import { validateSigninResponse } from "../../helpers/payloadValidator"

test("Validate Sign In API logs", async () => {

 const signinCall = await getSigninLog()

 console.log("Sign In Log Entry:", JSON.stringify(signinCall, null, 2))

 expect(signinCall).toBeDefined()
 expect(signinCall.url).toContain("identity/auth/signin")
 expect(signinCall.method).toBe("POST")
 expect(signinCall.status).toBe(200)

 if (signinCall.response) {
  validateSigninResponse(signinCall.response)
 }

 if (signinCall.requestBody) {
  expect(signinCall.requestBody).toHaveProperty("username")
  expect(signinCall.requestBody).toHaveProperty("isCaptchaVerified")
 }

})

test("Validate Invalid Sign In API logs", async () => {

 const invalidCall = await getInvalidSigninLog()

 console.log("Invalid Sign In Log Entry:", JSON.stringify(invalidCall, null, 2))

 expect(invalidCall).toBeDefined()
 expect(invalidCall.url).toContain("identity/auth/signin")
 expect(invalidCall.method).toBe("POST")

 // Response should not indicate success
 expect(invalidCall.response.messageType).not.toBe("success")
 expect(invalidCall.response.messageCode).not.toBe("SIGN_IN_SUCCESS")

 // Should not contain access token
 expect(invalidCall.response.data?.accessToken).toBeFalsy()

 // Request body should have the invalid credentials
 expect(invalidCall.requestBody).toHaveProperty("username")
 expect(invalidCall.requestBody.password).toBe("WrongPassword123!")

})