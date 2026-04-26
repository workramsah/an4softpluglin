import { initChatModel } from "langchain";
import { CheerioWebBaseLoader } from "@langchain/community/document_loaders/web/cheerio"
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import express from "express";

import axios from "axios"
import dotenv from "dotenv";
dotenv.config();

const app = express();
const port = 3000;

app.use(express.json());

process.env.GROQ_API_KEY 

const model = await initChatModel("llama-3.3-70b-versatile", {
  modelProvider: "groq",
});

   

const systemPrompt = `we are building an API, whose rensponsiblity will be taking the URL as a params the we need provode the response in the Q/A (which realtead to customer support). from the format example: guest: "Hi/hello,hay", bot: "Welcome to our shop, how i can i help you", 
you job is to get the context form the paragrap, and create the Autoreply, Autoreply includes {queries[hi, hellow, hey], "answer", keywords: []} give me such quries and answer minimum 20, only return the json array
Key constraints:
we dont need explaination
Must follow the giving context
Act as you are Senior Customer Support Agent
`
// Store raw data call this function
async function Storeraw(value){
    const res = await axios.post("https://nodedatabase-ebil.onrender.com/api/text/",{
        comptext:value
    })
    console.log(res.data)
    return res.data;
 }


 
//its send json to db
 async function Send(jsons){
    const res = await axios.post("https://nodedatabase-ebil.onrender.com/api/jsons/",{
        compjson:jsons
    })
    console.log(res.data)
    return res.data;
 }

 //its will get raw from db
 async function Getdata(num){
    const res = await axios.get(`https://nodedatabase-ebil.onrender.com/api/text/${num}`)
    const datass =res.data.comptext
    return await answerQuestion(datass, systemPrompt);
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
   const jsons = response.content
   const sendResult = await Send(jsons)
     console.log(jsons)
   return { response: response.content, sendResult };
 }


 // to get url
async function getUrl(id) {
  try {
    const res = await axios.get(`https://nodedatabase-ebil.onrender.com/api/url/${id}`);
    const urls= (res.data.compurl);
    console.log(urls);
    const loader = new CheerioWebBaseLoader(urls, {
   selector: "p",
})

const docs = await loader.load();

const value = (docs[0].pageContent);

const storedData = await Storeraw(value)

    return res.data, storedData;
  } catch (error) {
    console.error("Error fetching URL:", error);
    return null;
  }
}

// API endpoint: GET /json/:id
app.get('/urlss/:id', async function jsonParse (req, res) {
    try {
        const {id} = req.params;
        const result = await getUrl(id);
        res.json({ success: true, message: "URL processed successfully", data: result });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});




// API endpoint: GET /json/:id
app.get('/jsonss/:id', async function jsonParse (req, res) {
    try {
        const {id} = req.params;
        const result = await Getdata(id);
        res.json({ success: true, message: "Data json processed successfully", data: result });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});





// its get url and send to raw website data to database, its take id of url
// await getUrl(2)


// Start the server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
    console.log('Test with: http://localhost:3000/json/2');
});

// its get raw data and make json and save to database, its take id of raw data
// await Getdata(2)


