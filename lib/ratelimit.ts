import "server-only";

/**
 * Rate limiting for the contact form.
 *
 * Uses **Upstash Redis** (`@upstash/ratelimit`) when `UPSTASH_REDIS_REST_URL`
 * and `UPSTASH_REDIS_REST_TOKEN` are set — that's the recommended mode for
 * serverless (shared state across instances, survives cold starts). Otherwise
 * falls back to an in-memory sliding window, which is per-instance only (fine
 * for low volume / local dev).
 *
 * The Upstash clients are imported dynamically so the dependency is only loaded
 * when actually configured.
 */

const LIMIT = 5; // requests
const WINDOW = "10 m"; // window (Upstash accepts humanized durations)

interface Limiter {
  limit: (identifier: string) => Promise<{ success: boolean }>;
}

let upstashLimiter: Limiter | null = null;

// ---- In-memory fallback (per instance) ----
const RATE_WINDOW_MS = 10 * 60 * 1000;
const hits = new Map<string, { count: number; first: number }>();

function inMemoryLimited(id: string): boolean {
  const now = Date.now();
  const entry = hits.get(id);
  if (!entry || now - entry.first > RATE_WINDOW_MS) {
    hits.set(id, { count: 1, first: now });
    return false;
  }
  entry.count += 1;
  return entry.count > LIMIT;
}

async function getUpstashLimiter(): Promise<Limiter | null> {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    return null;
  }
  if (!upstashLimiter) {
    const { Ratelimit } = await import("@upstash/ratelimit");
    const { Redis } = await import("@upstash/redis");
    const redis = Redis.fromEnv();
    upstashLimiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(LIMIT, WINDOW),
      prefix: "cometcastle:contact:",
    });
  }
  return upstashLimiter;
}

/**
 * Returns `true` when `identifier` (e.g. client IP) is over the limit and the
 * request should be rejected.
 */
export async function rateLimited(identifier: string): Promise<boolean> {
  const limiter = await getUpstashLimiter();
  if (!limiter) return inMemoryLimited(identifier);
  const { success } = await limiter.limit(identifier);
  return !success;
}
