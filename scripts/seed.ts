/**
 * Seed the database with realistic sample links.
 * Idempotent per URL (INSERT OR IGNORE on the unique url column).
 * Usage: npm run db:seed
 */
import { randomUUID } from 'node:crypto'
import { scriptClient } from './_client'
import { SCHEMA_STATEMENTS } from '../server/utils/schema'
import { SEED_LINKS } from './seed-data'

async function main() {
  const db = scriptClient()

  // Ensure schema exists so seeding works on a fresh DB.
  await db.batch(SCHEMA_STATEMENTS, 'write')

  const now = Date.now()
  const statements = SEED_LINKS.map((link) => {
    const created = now - (link.accessedMinutesAgo ?? 0) * 60_000 - 60_000
    const lastAccessed =
      link.accessedMinutesAgo == null ? null : now - link.accessedMinutesAgo * 60_000
    return {
      sql: `INSERT OR IGNORE INTO links
        (id, title, url, description, category, pinned, created_at, updated_at, last_accessed, access_count)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        randomUUID(),
        link.title,
        link.url,
        link.description,
        link.category,
        link.pinned ? 1 : 0,
        created,
        lastAccessed ?? created,
        lastAccessed,
        link.accessedMinutesAgo == null ? 0 : Math.floor(Math.random() * 40) + 1,
      ] as (string | number | null)[],
    }
  })

  await db.batch(statements, 'write')

  const count = await db.execute('SELECT COUNT(*) AS c FROM links')
  const total = Number((count.rows[0] as unknown as { c: number })?.c ?? 0)
  console.log(`✔ Seeded. Total links in DB: ${total}`)
  process.exit(0)
}

main().catch((err) => {
  console.error('✖ seed failed:', err)
  process.exit(1)
})
