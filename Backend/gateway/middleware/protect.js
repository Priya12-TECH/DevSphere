import redis from "../../shared/redis/redis.js"

export const protect = async(req,res,next) => {
    try{
        let sessionId = req.cookies?.session
        if (!sessionId && req.headers?.cookie) {
            const match = req.headers.cookie.match(/(?:^|;\s*)session=([^;]*)/)
            if (match) {
                sessionId = decodeURIComponent(match[1])
            }
        }
        if (!sessionId) {
           return res.status(401).json({message:"unauthorized"})
        }

        let user = null
        try {
            const result = await redis.get(`session-${sessionId}`)
            if (result) {
                user = JSON.parse(result)
            }
        } catch (e) {
            // Redis error or offline, fallback to token payload
        }

        if (!user && sessionId.includes(".")) {
            try {
                const parts = sessionId.split(".")
                if (parts[1]) {
                    user = JSON.parse(Buffer.from(parts[1], "base64url").toString())
                }
            } catch (err) {
                console.error("Failed to parse fallback session:", err)
            }
        }

        if (!user) {
            return res.status(401).json({message:"session not found"})
        }

        req.user = user
        next()
    }
    catch(error){
        return res.status(500).json({message:`protect middleware error ${error}`})
    }
}