/** Shared, environment-agnostic constants. */

export const APP_NAME = 'Edge Link Manager'
export const APP_TAGLINE = 'Blazing fast. Edge optimized.'

/** Search debounce in ms (spec: 150ms). */
export const SEARCH_DEBOUNCE_MS = 150

/** Max results returned by a single search. */
export const SEARCH_LIMIT = 50

/** Default number of rows shown per panel on the dashboard. */
export const PANEL_LIMIT = 6

/** Storage soft-limit shown in the UI (matches image: "of 10 MB"). */
export const STORAGE_LIMIT_BYTES = 10 * 1024 * 1024

/** Rate limiting for write endpoints. */
export const RATE_LIMIT_WINDOW_MS = 60_000
export const RATE_LIMIT_MAX_WRITES = 60

/** Allowed URL protocols. */
export const ALLOWED_PROTOCOLS = ['http:', 'https:'] as const

/** Known categories for seeded data / suggestions. */
export const CATEGORIES = [
  'Development',
  'Infrastructure',
  'Database',
  'Analytics',
  'Monitoring',
  'Design',
  'Productivity',
  'Documentation',
  'Finance',
  'General',
] as const

export type Category = (typeof CATEGORIES)[number]
