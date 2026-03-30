import Ajv from "ajv"
import schema from "../schemas/hubspotSchema.json"
import signinSchema from "../schemas/signinResponseSchema.json"

const ajv = new Ajv()

export function validatePayload(payload:any){

 const validate = ajv.compile(schema)

 const valid = validate(payload)

 if(!valid){
  throw new Error(JSON.stringify(validate.errors))
 }

 return true
}

export function validateSigninResponse(payload:any){

 const validate = ajv.compile(signinSchema)

 const valid = validate(payload)

 if(!valid){
  throw new Error("Signin response schema validation failed: " + JSON.stringify(validate.errors))
 }

 return true
}