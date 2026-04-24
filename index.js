import { TextLoader } from "@langchain/classic/document_loaders/fs/text"

import dotenv from  "dotenv"

dotenv.config()





const loader = new TextLoader("ram.txt")

const docs = await loader.load()





console.log(docs[0].pageContent)