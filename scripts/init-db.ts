/**
 * Initialize (or safely migrate) the Turso schema.
 * Usage:
 *   npm run db:init          # create tables/index/triggers if missing (idempotent)
 *   npm run db:init -- --reset  # drop everything first, then recreate
 */
import { scriptClient } from './_client'
import { SCHEMA_STATEMENTS, DROP_STATEMENTS } from '../server/utils/schema'

async function main() {
  const reset = process.argv.includes('--reset')
  const db = scriptClient()

  if (reset) {
    console.log('• Dropping existing objects (--reset)…')
    await db.batch(DROP_STATEMENTS, 'write')
  }

  console.log('• Applying schema…')
  await db.batch(SCHEMA_STATEMENTS, 'write')

  console.log('✔ Schema ready (links table, FTS5 index, triggers, indexes).')
  process.exit(0)
}

main().catch((err) => {
  console.error('✖ init-db failed:', err)
  process.exit(1)
})
