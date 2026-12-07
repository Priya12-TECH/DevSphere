import { ChatOpenRouter } from "@langchain/openrouter";
import dotenv from "dotenv";
dotenv.config();

const llm = new ChatOpenRouter({
  openRouterApiKey: process.env.OPENROUTER_API_KEY,
  apiKey: process.env.OPENROUTER_API_KEY,
  model: "deepseek/deepseek-chat",
  temperature: 0,
  maxTokens: 2048,
  modelKwargs: {
        provider: {
            ignore: ["DeepInfra"],
            allow_fallbacks: true

        }
    }
});
export default llm;