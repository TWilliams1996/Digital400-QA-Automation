import OpenAI from "openai"

const client = new OpenAI({
 apiKey: process.env.AZURE_OPENAI_API_KEY
})

async function generate(){

 const response = await client.chat.completions.create({

  model:"gpt-4o-mini",

  messages:[
   {
    role:"user",
    content:"Generate Playwright tests for a workflow trigger endpoint"
   }
  ]

 })

 console.log(response.choices[0].message.content)

}

generate()