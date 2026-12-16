import { Redis } from "ioredis";

// Shared Redis connection, used so rate limits hold across several server instances.
// Optional: without REDIS_URL the app falls back to in-memory limits (fine for one instance).

let client = null;

export const getRedis = () => {
  const url = String(process.env.REDIS_URL || "").trim();
  if (!url) return null;
  if (!client) {
    client = new Redis(url, {
      maxRetriesPerRequest: 2,
      enableOfflineQueue: false,
      lazyConnect: false,
    });
    client.on("error", (err) => console.warn("⚠️ Redis error:", err.message));
    client.on("ready", () => console.log("✅ Redis connected"));
  }
  return client;
};

export const closeRedis = async () => {
  if (client) {
    await client.quit().catch(() => client.disconnect());
    client = null;
  }
};
