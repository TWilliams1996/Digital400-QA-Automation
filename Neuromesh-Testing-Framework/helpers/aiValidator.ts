import { AzureOpenAI } from "openai"
import dotenv from "dotenv"

dotenv.config()

const openai = new AzureOpenAI({
 apiKey: process.env.AZURE_OPENAI_API_KEY,
 endpoint: process.env.AZURE_OPENAI_ENDPOINT,
 apiVersion: process.env.AZURE_OPENAI_API_VERSION
})

export async function aiValidate(payload:any){

 const result = await openai.chat.completions.create({

  model: process.env.AZURE_OPENAI_DEPLOYMENT_NAME || "gpt-4o-mini",

  messages:[
   {
    role:"system",
    content:"You are an API QA validation AI. Analyze the API response and report if the structure and data look correct."
   },
   {
    role:"user",
    content:`Validate this Sign In API response. Check if it has the correct structure (messageType, messageCode, data with accessToken and refreshToken). Report any issues:\n${JSON.stringify(payload, null, 2)}`
   }
  ]

 })

 return result.choices[0].message.content

}