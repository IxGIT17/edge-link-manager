import { createClient, type Client } from '@libsql/client/web'
import type { LinkRecord, LinkRow } from '~/types/link'

let client: Client | null = null

/**
 * Lazily create a singleton libSQL client. Turso credentials are REQUIRED —
 * we throw a clear error rather than silently falling back to a local file.
 */
export function getDb(): Client {
  if (client) return client

  const config = useRuntimeConfig()
  const url = config.tursoDatabaseUrl
  const authToken = config.tursoAuthToken

  if (!url) {
    throw createError({
      statusCode: 500,
      statusMessage:
        'TURSO_DATABASE_URL is not set. Configure Turso credentials (see .env.example).',
    })
  }

  client = createClient({ url, authToken: authToken || undefined })
  return client
}

/** Convert a raw libSQL row into a typed LinkRecord. */
export function rowToLink(row: Record<string, unknown>): LinkRecord {
  const r = row as unknown as LinkRow
  return {
    id: String(r.id),
    title: String(r.title),
    url: String(r.url),
    description: String(r.description ?? ''),
    category: String(r.category ?? 'General'),
    pinned: Number(r.pinned) === 1,
    created_at: Number(r.created_at),
    updated_at: Number(r.updated_at),
    last_accessed: r.last_accessed == null ? null : Number(r.last_accessed),
    access_count: Number(r.access_count ?? 0),
  }
}

/** Column list shared across queries. */
export const LINK_COLUMNS =
  'id, title, url, description, category, pinned, created_at, updated_at, last_accessed, access_count'
