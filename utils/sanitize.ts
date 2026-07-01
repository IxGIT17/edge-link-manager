import { ALLOWED_PROTOCOLS } from '~/constants'

/** Collapse whitespace and trim. */
export function normalizeText(input: string): string {
  return input.replace(/\s+/g, ' ').trim()
}

/**
 * Validate + normalize a URL. Returns the canonical href, or null if invalid
 * or not an allowed protocol (blocks javascript:, data:, etc.).
 */
export function sanitizeUrl(input: string): string | null {
  const trimmed = input.trim()
  if (!trimmed) return null
  let candidate = trimmed
  // Add a scheme if the user typed a bare domain.
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate)) {
    candidate = `https://${candidate}`
  }
  try {
    const parsed = new URL(candidate)
    if (!ALLOWED_PROTOCOLS.includes(parsed.protocol as (typeof ALLOWED_PROTOCOLS)[number])) {
      return null
    }
    return parsed.href
  } catch {
    return null
  }
}

/**
 * Turn free-text search input into a safe FTS5 MATCH expression.
 * - Preserves quoted phrases.
 * - Escapes embedded double quotes.
 * - Adds a prefix wildcard to the final bare token for partial-word matching.
 * Returns '' when there is nothing searchable (caller treats as empty search).
 */
export function toFtsQuery(raw: string): string {
  const input = raw.trim()
  if (!input) return ''

  // Split into quoted phrases and bare tokens.
  const tokens: string[] = []
  const regex = /"([^"]*)"|(\S+)/g
  let match: RegExpExecArray | null
  while ((match = regex.exec(input)) !== null) {
    if (match[1] !== undefined) {
      const phrase = match[1].replace(/"/g, '""').trim()
      if (phrase) tokens.push(`"${phrase}"`)
    } else if (match[2]) {
      // Strip FTS operator characters from bare tokens to avoid syntax errors.
      const cleaned = match[2].replace(/["*()^:-]/g, '')
      if (cleaned) tokens.push(cleaned)
    }
  }

  if (tokens.length === 0) return ''

  // Prefix-match the last bare token so results update while typing.
  const last = tokens[tokens.length - 1]!
  if (!last.startsWith('"')) {
    tokens[tokens.length - 1] = `${last}*`
  }

  return tokens.join(' ')
}
