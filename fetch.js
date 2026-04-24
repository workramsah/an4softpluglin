import { initChatModel } from "langchain";
import { CheerioWebBaseLoader } from "@langchain/community/document_loaders/web/cheerio"
import { HumanMessage, SystemMessage } from "@langchain/core/messages";


import axios from "axios"
import dotenv from "dotenv";
dotenv.config();

process.env.GROQ_API_KEY 

const model = await initChatModel("llama-3.3-70b-versatile", {
  modelProvider: "groq",
});




const loader = new CheerioWebBaseLoader("https://myodoopartner.com", {
   selector: "p",
})

const docs = await loader.load();

const value = (docs[0].pageContent);

const systemPrompt = `we are building an API, whose rensponsiblity will be taking the URL as a params the we need provode the response in the Q/A (which realtead to customer support). from the format example: guest: "Hi/hello,hay", bot: "Welcome to our shop, how i can i help you", 
you job is to get the context form the paragrap, and create the Autoreply, Autoreply includes {queries[hi, hellow, hey], "answer", keywords: []} give me such quries and answer minimum 20, only return the json array
Key constraints:
we dont need explaination
Must follow the giving context
Act as you are Senior Customer Support Agent
`
// Store raw data call this function
async function Storeraw(){
    const res = await axios.post("https://nodedatabase-ebil.onrender.com/api/company/",{
        companyname:value,
        phone:77778,
        email:"test@example.com",
        sector:"https://myodoopartner.com"
    })
    console.log(res.data)
 }


//its store json in db automatic call getdata()
 async function Send(email){
    const res = await axios.post("https://nodedatabase-ebil.onrender.com/api/company/",{
        companyname:"aaa",
        phone:77778,
        email:email,
        sector:"https://myodoopartner.com"
    })
    console.log(res.data)
 }

 async function Getdata(){
    const res = await axios.get("https://nodedatabase-ebil.onrender.com/api/company/52")
    const datass =res.data.companyname
    await answerQuestion(datass, systemPrompt);
 }


 async function answerQuestion(datass, systemPrompt) {
   // const relevantDocs = keywordSearch(question, chunks);
   // const context = relevantDocs.map((d) => d.pageContent).join("\n\n---\n\n");
 
   const messages = [
     new SystemMessage(`You are a helpful assistant. Answer systemPrompt based ONLY on the provided document context.
 If the answer is not in the document, say "I couldn't find that information in the document."
 Be concise and accurate.`),
     new HumanMessage(`Document context:
 ${JSON.stringify(datass, null, 2)}
 
 Question: ${systemPrompt}`),

   ];
 
   const response = await model.invoke(messages);
   const email = response.content
     await Send(email)
     console.log(email)
   return response.content;
 }


 // to get url
async function getUrl() {
  try {
    const res = await axios.get("https://nodedatabase-ebil.onrender.com/api/url");
    const urls= (res.data[9].compurl);
    return res.data;
  } catch (error) {
    console.error("Error fetching URL:", error);
    return null;
  }
}

 
//  Send()
//  Getdata()

// console.log(value)


// 1) Store raw data
// Storeraw()

// 2) to generate prompt and send to database
// Getdata()

await getUrl()



