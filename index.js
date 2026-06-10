import 'dotenv/config';
import Groq from "groq-sdk";
import express from 'express'


const groq = new Groq( {apikey:process.env.GROQ_API_KEY});
async function main() {
  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
        {
            role:"system",
            content:`You are a Smart assistant who answers questions related to MERN stack. If asked any other Languages say that You answer only mern related answers`
        },
      {
        role: "user",
        content: "Explain java",
      },
    ],
  });
  console.log(completion.choices[0].message.content);
}
main().catch(console.error);