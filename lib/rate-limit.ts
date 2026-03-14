/**
 * In-memory rate limiter for auth routes.
 * For production at scale, use Redis or similar.
 */

const windowMs = 15 * 60 * 1000; // 15 minutes
const maxAttempts = 10;
const store = new Map<string, { count: number; resetAt: number }>();

function getKey(identifier: string): string {
  return `rl:${identifier}`;
}

export function rateLimitAuth(identifier: string): { ok: boolean; remaining: number } {
  const key = getKey(identifier);
  const now = Date.now();
  let entry = store.get(key);

  if (!entry) {
    entry = { count: 1, resetAt: now + windowMs };
    store.set(key, entry);
    return { ok: true, remaining: maxAttempts - 1 };
  }

  if (now > entry.resetAt) {
    entry = { count: 1, resetAt: now + windowMs };
    store.set(key, entry);
    return { ok: true, remaining: maxAttempts - 1 };
  }

  entry.count += 1;
  if (entry.count > maxAttempts) {
    return { ok: false, remaining: 0 };
  }
  return { ok: true, remaining: maxAttempts - entry.count };
}
