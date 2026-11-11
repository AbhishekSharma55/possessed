// In-memory sliding-window rate limiter, per IP. The clock is injected so tests can move time.
import type { RateLimitDecision, RateLimiter } from "./types";

export const HOUR_MS = 60 * 60 * 1000;

export type RateLimiterOptions = {
  limit: number;
  windowMs?: number;
  now: () => number;
};

export function createRateLimiter(options: RateLimiterOptions): RateLimiter {
  const windowMs = options.windowMs ?? HOUR_MS;
  const hits = new Map<string, number[]>();

  return {
    check(ip): RateLimitDecision {
      const now = options.now();
      const recent = (hits.get(ip) ?? []).filter((time) => now - time < windowMs);
      const oldest = recent[0];
      if (recent.length >= options.limit && oldest !== undefined) {
        hits.set(ip, recent);
        return { allowed: false, retryAfterSeconds: Math.ceil((oldest + windowMs - now) / 1000) };
      }
      recent.push(now);
      hits.set(ip, recent);
      return { allowed: true };
    },
  };
}
