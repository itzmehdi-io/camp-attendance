import { env } from "cloudflare:workers";

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
};

type RateStub = {
  consume(limit: number, windowMs: number): Promise<RateLimitResult>;
  reset(): Promise<void>;
};

function stubFor(key: string): RateStub {
  return env.RATE_LIMIT.get(
    env.RATE_LIMIT.idFromName(key),
  ) as unknown as RateStub;
}

export async function consumeRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<RateLimitResult> {
  try {
    return await stubFor(key).consume(limit, windowMs);
  } catch (error) {
    // Fail closed: every caller protects a security-sensitive action (login,
    // registration, attendance). A storage hiccup must not disable throttling.
    console.error("rate limit failed", error);
    return { allowed: false, remaining: 0, retryAfterMs: 30_000 };
  }
}

export async function resetRateLimit(key: string): Promise<void> {
  try {
    await stubFor(key).reset();
  } catch (error) {
    console.error("rate limit reset failed", error);
  }
}
