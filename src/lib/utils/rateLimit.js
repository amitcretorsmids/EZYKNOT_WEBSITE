/**
 * Lightweight in-memory sliding-window rate limiter for sensitive API routes
 * (OTP requests, verification checks, contact inquiries).
 * Note: For multi-instance production deployments, back this with Redis/Upstash.
 */

const rateStore = new Map();

export function checkRateLimit(key, { maxRequests = 5, windowMs = 60_000 } = {}) {
  const now = Date.now();
  const windowStart = now - windowMs;
  const timestamps = (rateStore.get(key) || []).filter((ts) => ts > windowStart);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    return {
      allowed: false,
      retryAfterSeconds,
      remaining: 0,
    };
  }

  timestamps.push(now);
  rateStore.set(key, timestamps);

  return {
    allowed: true,
    retryAfterSeconds: 0,
    remaining: maxRequests - timestamps.length,
  };
}

export function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || "unknown";
}
