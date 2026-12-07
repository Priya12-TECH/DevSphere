import express from 'express'
import dotenv from 'dotenv'
import { connectDb } from './config/db.js';
import router from './routes/ai.route.js';
dotenv.config()
const port = process.env.PORT || 8004

const app = express();
app.use(express.json())
app.use("/",router)

app.get("/",(req,res)=>{
    res.json("message: hello from ai service")
})

console.log(
    "API Key Loaded:",
    !!process.env.OPENROUTER_API_KEY
);
app.listen(port,()=>{
    connectDb()
    console.log(`project is running at ${port}`)
})