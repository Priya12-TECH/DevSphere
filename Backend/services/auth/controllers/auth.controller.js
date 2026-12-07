import { app } from "../config/firebase.js"
import {getAuth} from "firebase-admin/auth"
import User  from "../models/user.model.js"
import crypto from "crypto"
import redis from "../../../shared/redis/redis.js"

export const login = async (req,res) => {
    try {
        const {token} = req.body
        const decoded = await getAuth(app).verifyIdToken(token)
        let user = await User.findOne({
            firebaseUid: decoded.uid
        })
        if (!user) {
            user = await User.create({
                firebaseUid:decoded.uid,
                name:decoded.name,
                email:decoded.email,
                avatar:decoded.picture
            })
        }
        const sessionData = {
            name:user.name,
            _id:user._id,
            email:user.email,
            avatar:user.avatar
        }
        const payloadB64 = Buffer.from(JSON.stringify(sessionData)).toString("base64url")
        const sessionId = `${crypto.randomUUID()}.${payloadB64}`

        try {
            await redis.set(`session-${sessionId}`,JSON.stringify(sessionData),"EX",7*24*60*60)
        } catch (e) {
            console.warn("Redis session store warning:", e.message)
        }

        res.cookie("session",sessionId,{
            httpOnly:true,
            secure:false,
            sameSite:"strict",
            maxAge:7*24*60*60*1000
        })
        return res.status(200).json(user)
    }
    catch(error){
    console.error("LOGIN ERROR:", error);
    return res.status(500).json({
        message:`login error ${error}`
    })
    }
}
export const logout = async(req, res) => {
    try {
        let sessionId = req.cookies?.session;
        if (!sessionId && req.headers?.cookie) {
            const match = req.headers.cookie.match(/(?:^|;\s*)session=([^;]*)/);
            if (match) {
                sessionId = decodeURIComponent(match[1]);
            }
        }
        if (sessionId) {
            try {
                await redis.del(`session-${sessionId}`);
            } catch (e) {
                console.warn("Redis logout del error:", e.message);
            }
        }
        res.clearCookie("session", {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            path: "/"
        });
        return res.status(200).json({ message: "Logout successfully" });
    }
    catch(error) {
        return res.status(500).json({
            message: `logout error ${error}`
        });
    }
}
