import { getRedis } from "../config/redis.js";

/**
 * Fixed-window rate limiter.
 * - With REDIS_URL set, counts live in Redis, so limits hold across every server instance.
 * - Without it, counts live in this process's memory (fine for a single instance).
 * If Redis is unreachable the request is allowed (fail open) and the problem is logged,
 * so a cache outage never takes the whole API down.
 *
 * Keyed by req.user._id when authenticated, otherwise req.ip.
 */

const memoryStore = (windowMs) => {
  const hits = new Map();
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (now > entry.resetAt) hits.delete(key);
    }
  }, Math.max(windowMs, 60_000));
  timer.unref?.();

  return async (key) => {
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || now > entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    return { count: entry.count, resetMs: entry.resetAt - now };
  };
};

// INCR and set the expiry in one atomic step.
const INCR_SCRIPT = `
local current = redis.call("INCR", KEYS[1])
if current == 1 then redis.call("PEXPIRE", KEYS[1], ARGV[1]) end
return { current, redis.call("PTTL", KEYS[1]) }
`;

const redisStore = (redis, name, windowMs) => async (key) => {
  const [count, ttl] = await redis.eval(INCR_SCRIPT, 1, `rl:${name}:${key}`, windowMs);
  return { count: Number(count), resetMs: Number(ttl) > 0 ? Number(ttl) : windowMs };
};

export const createRateLimiter = ({
  name,
  windowMs,
  max,
  message = "Too many requests. Please try again later.",
  keyGenerator,
}) => {
  if (!name) throw new Error("createRateLimiter needs a unique name.");
  const fallback = memoryStore(windowMs);

  return async (req, res, next) => {
    const key = keyGenerator ? keyGenerator(req) : req.user?._id?.toString() || req.ip || "unknown";

    let result;
    const redis = getRedis();
    try {
      result = redis && redis.status === "ready" ? await redisStore(redis, name, windowMs)(key) : await fallback(key);
    } catch (err) {
      console.warn(`⚠️ Rate limiter "${name}" fell back to memory:`, err.message);
      result = await fallback(key);
    }

    res.setHeader("RateLimit-Limit", String(max));
    res.setHeader("RateLimit-Remaining", String(Math.max(0, max - result.count)));

    if (result.count > max) {
      res.setHeader("Retry-After", String(Math.max(1, Math.ceil(result.resetMs / 1000))));
      return res.status(429).json({ success: false, statusCode: 429, message });
    }
    return next();
  };
};
