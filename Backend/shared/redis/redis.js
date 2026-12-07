import Redis from "ioredis"

function getRedisUrl() {
  const url = process.env.REDIS_URL || "redis://127.0.0.1:6379"
  if (url.startsWith("http://")) {
    return url.replace("http://", "redis://")
  }
  if (url.startsWith("https://")) {
    return url.replace("https://", "rediss://")
  }
  return url
}

const redis = new Redis(getRedisUrl(), {
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
  connectTimeout: 2000,
  retryStrategy: (times) => Math.min(times * 1000, 5000),
})

redis.on("connect", () => {
  console.log("redis connected")
})

redis.on("error", (err) => {
  // Gracefully handle error events so Node process does not crash when Redis is offline
})

export default redis