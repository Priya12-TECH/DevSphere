import express from 'express'
import dotenv from 'dotenv'
import { connectDb } from './config/db.js';
import router from './routes/project.route.js';

dotenv.config()
const port = process.env.PORT || 8002

const app = express();
app.use(express.json())

app.use("/",router)

app.get("/health",(req,res)=>{
    res.json("message: hello from project")
})

app.listen(port,()=>{
    connectDb()
    console.log(`project is running at ${port}`)
})