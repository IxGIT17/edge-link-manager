import type { Client, InArgs } from '@libsql/client/web'
import { getDb, rowToLink, LINK_COLUMNS } from './db'
import { SCHEMA_STATEMENTS } from './schema'
import type { LinkRecord } from '~/types/link'
import { PANEL_LIMIT, SEARCH_LIMIT } from '~/constants'

let initialized = false

/** Ensure the schema exists (runs once per instance). Idempotent. */
export async function ensureSchema(db: Client = getDb()): Promise<void> {
  if (initialized) return
  await db.batch(SCHEMA_STATEMENTS, 'write')
  initialized = true
}

/** Parameterized query helper. */
async function query(sql: string, args: InArgs = []): Promise<LinkRecord[]> {
  const db = getDb()
  await ensureSchema(db)
  const res = await db.execute({ sql, args })
  return res.rows.map((r) => rowToLink(r as unknown as Record<string, unknown>))
}

export async function getRecent(limit = PANEL_LIMIT): Promise<LinkRecord[]> {
  return query(
    `SELECT ${LINK_COLUMNS} FROM links
     ORDER BY (last_accessed IS NULL), last_accessed DESC, created_at DESC
     LIMIT ?`,
    [limit],
  )
}

export async function getPinned(limit = PANEL_LIMIT): Promise<LinkRecord[]> {
  return query(
    `SELECT ${LINK_COLUMNS} FROM links
     WHERE pinned = 1
     ORDER BY updated_at DESC
     LIMIT ?`,
    [limit],
  )
}

export async function getById(id: string): Promise<LinkRecord | null> {
  const rows = await query(`SELECT ${LINK_COLUMNS} FROM links WHERE id = ?`, [id])
  return rows[0] ?? null
}

export async function findByUrl(url: string): Promise<LinkRecord | null> {
  const rows = await query(`SELECT ${LINK_COLUMNS} FROM links WHERE url = ?`, [url])
  return rows[0] ?? null
}

export interface InsertLinkArgs {
  id: string
  title: string
  url: string
  description: string
  category: string
  pinned: boolean
  now: number
}

export async function insertLink(a: InsertLinkArgs): Promise<LinkRecord> {
  await query(
    `INSERT INTO links (id, title, url, description, category, pinned, created_at, updated_at, last_accessed, access_count)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, 0)`,
    [a.id, a.title, a.url, a.description, a.category, a.pinned ? 1 : 0, a.now, a.now],
  )
  const created = await getById(a.id)
  if (!created) throw new Error('Insert failed')
  return created
}

export async function updateLink(
  id: string,
  fields: Partial<Pick<LinkRecord, 'title' | 'url' | 'description' | 'category' | 'pinned'>>,
  now: number,
): Promise<LinkRecord | null> {
  const sets: string[] = []
  const args: InArgs = []
  if (fields.title !== undefined) {
    sets.push('title = ?')
    args.push(fields.title)
  }
  if (fields.url !== undefined) {
    sets.push('url = ?')
    args.push(fields.url)
  }
  if (fields.description !== undefined) {
    sets.push('description = ?')
    args.push(fields.description)
  }
  if (fields.category !== undefined) {
    sets.push('category = ?')
    args.push(fields.category)
  }
  if (fields.pinned !== undefined) {
    sets.push('pinned = ?')
    args.push(fields.pinned ? 1 : 0)
  }
  sets.push('updated_at = ?')
  args.push(now)
  args.push(id)

  await query(`UPDATE links SET ${sets.join(', ')} WHERE id = ?`, args)
  return getById(id)
}

export async function setPinned(id: string, pinned: boolean, now: number): Promise<LinkRecord | null> {
  await query(`UPDATE links SET pinned = ?, updated_at = ? WHERE id = ?`, [pinned ? 1 : 0, now, id])
  return getById(id)
}

export async function recordAccess(id: string, now: number): Promise<LinkRecord | null> {
  await query(
    `UPDATE links SET last_accessed = ?, access_count = access_count + 1 WHERE id = ?`,
    [now, id],
  )
  return getById(id)
}

export async function deleteLink(id: string): Promise<boolean> {
  const db = getDb()
  await ensureSchema(db)
  const res = await db.execute({ sql: `DELETE FROM links WHERE id = ?`, args: [id] })
  return res.rowsAffected > 0
}

export async function search(ftsExpr: string, limit = SEARCH_LIMIT): Promise<LinkRecord[]> {
  return query(
    `SELECT ${LINK_COLUMNS.split(', ')
      .map((c) => `l.${c}`)
      .join(', ')}
     FROM links_fts f
     JOIN links l ON l.rowid = f.rowid
     WHERE links_fts MATCH ?
     ORDER BY bm25(links_fts), l.pinned DESC, l.last_accessed DESC
     LIMIT ?`,
    [ftsExpr, limit],
  )
}

export interface DbStats {
  totalLinks: number
  storageBytes: number
  lastSyncAt: number
}

export async function getStats(): Promise<DbStats> {
  const db = getDb()
  await ensureSchema(db)
  const res = await db.execute(
    `SELECT
       COUNT(*) AS total,
       COALESCE(SUM(LENGTH(id) + LENGTH(title) + LENGTH(url) + LENGTH(description) + LENGTH(category)), 0) AS bytes,
       COALESCE(MAX(updated_at), 0) AS last_sync
     FROM links`,
  )
  const row = res.rows[0] as unknown as { total: number; bytes: number; last_sync: number }
  return {
    totalLinks: Number(row?.total ?? 0),
    // Rough on-disk estimate: raw text * overhead factor for indexes/FTS.
    storageBytes: Math.round(Number(row?.bytes ?? 0) * 2.5),
    lastSyncAt: Number(row?.last_sync ?? 0),
  }
}
