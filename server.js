import { TextLoader } from "@langchain/classic/document_loaders/fs/text"
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { initChatModel } from "langchain";
import axios from "axios"
import dotenv from "dotenv";
dotenv.config();

const loader = new TextLoader("ram.txt");
const docs = await loader.load();
const value =(docs[0].pageContent);

process.env.GROQ_API_KEY 

const model = await initChatModel("llama-3.3-70b-versatile", {
  modelProvider: "groq",
});

 const questions = "when he born ?"

async function Send() {
  const ram = await axios.get("https://nodedatabase-ebil.onrender.com/api/company/43");

  const datass = ram.data;

  console.log(datass.sector);
  await summarizeDocument(datass);
 await answerQuestion(datass, questions);
}

Send()



async function summarizeDocument(datass) {
  console.log("⏳ Generating summary...\n");

  // const fullText = docs
  //   .map((d) => d.pageContent)
  //   .join("\n")
  //   .slice(0, 8000);

  const messages = [
    new SystemMessage("You are an expert document summarizer. Provide a clear structured summary."),
    new HumanMessage(`Summarize the following document. Include:
1. 📌 Main Topic
2. 🔑 Key Points (bullet list)
3. 📝 Brief Overview (2-3 sentences)

Document:
${JSON.stringify(datass, null, 2)}`),
  ];

  const response = await model.invoke(messages);
  console.log(response.content)
  return response.content;
}

async function answerQuestion(datass, questions) {
  // const relevantDocs = keywordSearch(question, chunks);
  // const context = relevantDocs.map((d) => d.pageContent).join("\n\n---\n\n");

  const messages = [
    new SystemMessage(`You are a helpful assistant. Answer questions based ONLY on the provided document context.
If the answer is not in the document, say "I couldn't find that information in the document."
Be concise and accurate.`),
    new HumanMessage(`Document context:
${JSON.stringify(datass, null, 2)}

Question: ${questions}`),
  ];

  const response = await model.invoke(messages);
  console.log(response.content)
  return response.content;
}


