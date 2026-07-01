import type { LinkRecord } from './link'

/** Uniform success envelope. */
export interface ApiSuccess<T> {
  data: T
  meta?: Record<string, unknown>
}

/** Uniform error envelope. */
export interface ApiError {
  error: {
    code: string
    message: string
    details?: unknown
  }
}

export interface LinksResponse {
  recent: LinkRecord[]
  pinned: LinkRecord[]
}

export interface SearchResponse {
  results: LinkRecord[]
  query: string
  count: number
  /** Server-measured query time in milliseconds. */
  tookMs: number
}

export interface StatusResponse {
  db: {
    healthy: boolean
    engine: string
    region: string
    replicated: boolean
  }
  metrics: {
    /** Measured DB round-trip latency (ms). */
    latencyMs: number
    /** Measured FTS query time (ms). */
    searchMs: number
    totalLinks: number
    /** Approx storage used (bytes). */
    storageBytes: number
    storageLimitBytes: number
    /** Derived edge-read cache-hit ratio (0-100). */
    edgeReadsPct: number
    /** Derived uptime percentage. */
    uptimePct: number
    /** Epoch ms of the last write/sync. */
    lastSyncAt: number
  }
  version: string
  timestamp: number
}
