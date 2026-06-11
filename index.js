import 'dotenv/config';
import Groq from "groq-sdk";
import express from 'express'
import {tavily }from "@tavily/core";

const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });

const groq = new Groq( {apikey:process.env.GROQ_API_KEY});
async function main() {
 const messsage= [
        {
            role:"system",
            content:`You are a Smart assistant who provides one to five words  answer on current currency and also give how much of that currency is to the doller. If given states then give the currency
            of the its respected country. The data should be accurate as of present time. If no data found return data not available
            1.searchWeb({query}:{query:String}) // Get the currency of given countries with comparing to how much of that is to doller
            `
        },
      {
        role: "user",
        content: "Rupee",
      },
    ]
while(true){
const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages:messsage,
     "tools": [
    {
      type: "function",
      function: {
        name: "searchWeb",
        description: "Get the currency of given countries with comparing to how much of that is to doller",
      parameters: {
          type: "object",
          properties: {
            query:{
              type: "string",
              description: "Search query to perform search on",
            }
          },
          required: ["query"]
        }
      }
    }
  ],
  tool_choice:'auto'
  });
  
  messsage.push(completion.choices[0].message)
  const toolcall= completion.choices[0].message.tool_calls;

  if(!toolcall){
    console.log(`Asst : ${completion.choices[0].message.content}`);
    break;
  }
  
 for(const tool of toolcall){
    // console.log("tools : ",tools);
    const functionName=tool.function.name;
    const params=tool.function.arguments

   

    if(functionName=="searchWeb"){
      const toolresult=await searchWeb(JSON.parse(params))
      // console.log(toolresult);
      
    }
    messsage.push({
    tool_call_id:tool.id,
    role:'tool',
    function:functionName,
    content:toolresult
   })
    
 }
}
  
  // const completion2 = await groq.chat.completions.create({
  //   model: "llama-3.3-70b-versatile",
  //   messages:messsage,
  //    "tools": [
  //   {
  //     type: "function",
  //     function: {
  //       name: "searchWeb",
  //       description: "Get the currency of given countries with comparing to how much of that is to doller",
  //     parameters: {
  //         type: "object",
  //         properties: {
  //           query:{
  //             type: "string",
  //             description: "Search query to perform search on",
  //           }
  //         },
  //         required: ["query"]
  //       }
  //     }
  //   }
  // ],
  // tool_choice:'auto'
  // });
  // console.log(JSON.stringify(completion2.choices[0].message,null,2));
}
main().catch(console.error);


async function searchWeb({query}) {
  console.log("calling WEBSEARCH.......");
  const response = await tvly.search(query);
 const finalres=response.results.map((result)=>result.content).join('\n\n')
    return finalres;
}