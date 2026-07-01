import type { H3Event } from 'h3'
import { RATE_LIMIT_MAX_WRITES, RATE_LIMIT_WINDOW_MS } from '~/constants'
import { fail } from './response'

/**
 * Simple in-memory sliding-window rate limiter for write endpoints.
 * Note: per-instance only (Edge functions are ephemeral) — this is a best-effort
 * guard against bursts, not a distributed limiter.
 */
const hits = new Map<string, number[]>()

function clientKey(event: H3Event): string {
  const xff = getRequestHeader(event, 'x-forwarded-for')
  const ip = xff?.split(',')[0]?.trim() || getRequestHeader(event, 'x-real-ip') || 'local'
  return ip
}

export function enforceRateLimit(event: H3Event): void {
  const key = clientKey(event)
  const now = Date.now()
  const windowStart = now - RATE_LIMIT_WINDOW_MS

  const timestamps = (hits.get(key) ?? []).filter((t) => t > windowStart)
  timestamps.push(now)
  hits.set(key, timestamps)

  // Opportunistic cleanup to bound memory.
  if (hits.size > 5000) {
    for (const [k, v] of hits) {
      if (v.every((t) => t <= windowStart)) hits.delete(k)
    }
  }

  if (timestamps.length > RATE_LIMIT_MAX_WRITES) {
    fail(429, 'RATE_LIMITED', 'Too many requests. Please slow down.')
  }
}
