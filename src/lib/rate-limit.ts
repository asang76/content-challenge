/**
 * Minimal in-memory sliding-window rate limiter for AI generation calls.
 *
 * This is process-local, which is fine for a single Vercel serverless
 * instance under light load but is NOT distributed. For production at
 * scale, swap this for a Redis-backed limiter (e.g. Upstash Ratelimit).
 */

const WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS = 5; // 5 generations per minute per user

const hits = new Map<string, number[]>();

export function checkRateLimit(key: string): { allowed: boolean; retryAfterMs?: number } {
  const now = Date.now();
  const timestamps = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);

  if (timestamps.length >= MAX_REQUESTS) {
    const oldest = timestamps[0];
    return { allowed: false, retryAfterMs: WINDOW_MS - (now - oldest) };
  }

  timestamps.push(now);
  hits.set(key, timestamps);
  return { allowed: true };
}
