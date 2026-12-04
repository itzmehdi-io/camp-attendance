import { DurableObject } from "cloudflare:workers";
import type { RateLimitResult } from "./rate-limit";

type State = { count: number; resetAt: number };

export class RateLimiterDO extends DurableObject<Env> {
  async consume(limit: number, windowMs: number): Promise<RateLimitResult> {
    const now = Date.now();
    // Run the read-modify-write in a storage transaction: two parallel requests
    // to the same key would otherwise both read the old count and one increment
    // would be lost, letting a burst slip past the limit.
    return this.ctx.storage.transaction(async (txn) => {
      let state = await txn.get<State>("state");
      if (!state || state.resetAt <= now) {
        state = { count: 0, resetAt: now + windowMs };
      }
      state.count += 1;
      await txn.put("state", state);
      return {
        allowed: state.count <= limit,
        remaining: Math.max(0, limit - state.count),
        retryAfterMs: Math.max(0, state.resetAt - now),
      };
    });
  }

  async reset(): Promise<void> {
    await this.ctx.storage.delete("state");
  }
}
