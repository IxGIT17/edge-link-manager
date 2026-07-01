import { createClient, type Client } from '@libsql/client'
import { readFileSync, existsSync } from 'node:fs'

/** Load .env for standalone scripts (no Nuxt runtime here). */
function loadEnv(): void {
  const path = new URL('../.env', import.meta.url)
  if (!existsSync(path)) return
  const content = readFileSync(path, 'utf-8')
  for (const line of content.split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (!m) continue
    const key = m[1]!
    let val = m[2]!.trim()
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1)
    }
    if (!process.env[key]) process.env[key] = val
  }
}

export function scriptClient(): Client {
  loadEnv()
  const url = process.env.TURSO_DATABASE_URL
  const authToken = process.env.TURSO_AUTH_TOKEN
  if (!url) {
    console.error('\n✖ TURSO_DATABASE_URL is not set. Copy .env.example to .env and fill it in.\n')
    process.exit(1)
  }
  return createClient({ url, authToken })
}
