import { request } from "@playwright/test"
import { ENV } from "../config/env.dev"
import signinPayload from "../data/signinPayload.json"

export async function logToApiLogger(logData: Record<string, unknown>) {

 const logger = await request.newContext({
  baseURL: ENV.API_LOGGER
 })

 await logger.post("/api/signin", {
  data: logData,
  headers: { "Content-Type": "application/json" }
 })
}

export async function getSigninLog() {

 const api = await request.newContext({
  baseURL: ENV.IDENTITY_BASE_URL,
  extraHTTPHeaders: {
   "Content-Type": "application/json",
   "Organization-Token": "org_3f8cA2XqL7vR9TzP1eGdWbNmY6qJkUoC"
  }
 })

 const response = await api.post(ENV.SIGNIN_ENDPOINT, { data: signinPayload })

 if (response.status() !== 200) {
  throw new Error(`Sign-in request failed with status ${response.status()}`)
 }

 const body = await response.json()

 const logEntry = {
  url: `${ENV.IDENTITY_BASE_URL}${ENV.SIGNIN_ENDPOINT}`,
  method: "POST",
  status: response.status(),
  requestBody: signinPayload,
  response: body,
  timestamp: new Date().toISOString()
 }

 // Send to API Logger dashboard
 await logToApiLogger(logEntry)

 return logEntry
}

export async function getInvalidSigninLog() {

 const api = await request.newContext({
  baseURL: ENV.IDENTITY_BASE_URL,
  extraHTTPHeaders: {
   "Content-Type": "application/json",
   "Organization-Token": "org_3f8cA2XqL7vR9TzP1eGdWbNmY6qJkUoC"
  }
 })

 const invalidPayload = {
  ...signinPayload,
  password: "WrongPassword123!"
 }

 const response = await api.post(ENV.SIGNIN_ENDPOINT, { data: invalidPayload })

 const body = await response.json()

 const logEntry = {
  url: `${ENV.IDENTITY_BASE_URL}${ENV.SIGNIN_ENDPOINT}`,
  method: "POST",
  status: response.status(),
  requestBody: invalidPayload,
  response: body,
  timestamp: new Date().toISOString()
 }

 // Send to API Logger dashboard
 await logToApiLogger(logEntry)

 return logEntry
}