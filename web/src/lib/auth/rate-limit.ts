interface RateBucket {
  count: number;
  resetAt: number;
}

declare global {
  var __ksebRateLimitStore: Map<string, RateBucket> | undefined;
}

function getStore(): Map<string, RateBucket> {
  if (!globalThis.__ksebRateLimitStore) {
    globalThis.__ksebRateLimitStore = new Map();
  }
  return globalThis.__ksebRateLimitStore;
}

function pruneExpired(store: Map<string, RateBucket>, now: number) {
  if (store.size < 200) return;
  for (const [k, bucket] of store.entries()) {
    if (bucket.resetAt <= now) {
      store.delete(k);
    }
  }
}

export function checkRateLimit(
  key: string,
  maxRequests = 15,
  windowMs = 60_000
): { allowed: boolean; retryAfterSec: number } {
  const store = getStore();
  const now = Date.now();
  pruneExpired(store, now);

  const existing = store.get(key);

  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((existing.resetAt - now) / 1000),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}
