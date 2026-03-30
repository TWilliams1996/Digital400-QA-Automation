import { request } from "@playwright/test"
import { ENV } from "../config/env.dev"

export async function createApiContext(){

 return await request.newContext({

  baseURL: ENV.BASE_URL,

  extraHTTPHeaders:{
   "Content-Type":"application/json"
  }

 })

}

export async function createIdentityApiContext(){

 return await request.newContext({

  baseURL: ENV.IDENTITY_BASE_URL,

  extraHTTPHeaders:{
   "Content-Type":"application/json",
   "Organization-Token":"org_3f8cA2XqL7vR9TzP1eGdWbNmY6qJkUoC"
  }

 })

}

export async function createAuthenticatedApiContext(accessToken: string){

 return await request.newContext({

  baseURL: ENV.BASE_URL,

  extraHTTPHeaders:{
   "Content-Type":"application/json",
   "Authorization": `Bearer ${accessToken}`
  }

 })

}