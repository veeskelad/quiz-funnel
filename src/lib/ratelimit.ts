import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const isProduction = process.env.NODE_ENV === "production";

const hasRedis =
  process.env.UPSTASH_REDIS_REST_KV_REST_API_URL &&
  process.env.UPSTASH_REDIS_REST_KV_REST_API_TOKEN;

if (!hasRedis && isProduction) {
  console.error("CRITICAL: Upstash Redis not configured — rate limiting will use in-memory fallback");
}

const ephemeralCache = new Map();

const redis = hasRedis
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_KV_REST_API_URL!,
      token: process.env.UPSTASH_REDIS_REST_KV_REST_API_TOKEN!,
    })
  : null;

const ratelimit = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(30, "10 s"),
      analytics: false,
      ephemeralCache,
    })
  : null;

const eventRatelimit = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(60, "10 s"),
      analytics: false,
      ephemeralCache,
    })
  : null;

// In-memory fallback when Redis is unavailable
const memoryLimits = new Map<string, { count: number; resetAt: number }>();

function checkMemoryLimit(identifier: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = memoryLimits.get(identifier);

  if (!entry || now > entry.resetAt) {
    memoryLimits.set(identifier, { count: 1, resetAt: now + windowMs });
    return true;
  }

  entry.count++;
  return entry.count <= maxRequests;
}

export async function checkRateLimit(
  identifier: string,
  type: "default" | "event" = "default"
): Promise<{ allowed: boolean }> {
  const limiter = type === "event" ? eventRatelimit : ratelimit;

  if (!limiter) {
    // No Redis: in-memory fallback (fail-closed in production)
    if (!isProduction) return { allowed: true };
    const maxReqs = type === "event" ? 60 : 30;
    return { allowed: checkMemoryLimit(identifier, maxReqs, 10_000) };
  }

  try {
    const { success } = await limiter.limit(identifier);
    return { allowed: success };
  } catch (e) {
    const message = e instanceof Error ? e.message : "unknown";
    console.error(`[ratelimit] ${message}`);
    // Redis error: fall back to in-memory
    if (isProduction) {
      const maxReqs = type === "event" ? 60 : 30;
      return { allowed: checkMemoryLimit(identifier, maxReqs, 10_000) };
    }
    return { allowed: true };
  }
}

export function getClientIp(req: Request): string {
  return (
    req.headers.get("x-real-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}
