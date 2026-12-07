import express from 'express'
import dotenv from 'dotenv'
import cors from "cors"
import cookieParser from 'cookie-parser'
import proxy from 'express-http-proxy'
import morgan from 'morgan'
import { getCurrentUser } from './controllers/user.controller.js'
import { protect } from './middleware/protect.js'
import { proxyWithHeader } from './utils/proxyWithHeader.js'
dotenv.config()

console.log("AUTH_SERVICE:", process.env.AUTH_SERVICE);
console.log("PROJECT_SERVICE:", process.env.PROJECT_SERVICE);

const port = process.env.PORT || 8000
const app = express();

app.use(cors({ 
    origin: (origin, callback) => {
        callback(null, true);
    },
    credentials: true
}))

app.use(cookieParser()) 
app.use(morgan("dev")) 

app.use("/api/auth",proxy(process.env.AUTH_SERVICE))
app.use("/api/project",protect,proxyWithHeader(process.env.PROJECT_SERVICE))
app.use("/api/file",protect,proxyWithHeader(process.env.FILE_SERVICE))
app.use("/api/ai",protect,proxyWithHeader(process.env.AI_SERVICE))

app.get("/api/me",protect,getCurrentUser)

app.get("/",(req,res)=>{
    res.json("hello from gateway")
})

app.listen(port,()=>{
    console.log(`gateway started at ${port}`)
})