/**
 * DDL for the links table, FTS5 index and sync triggers.
 * All statements are idempotent so init/migrate is safe to re-run.
 * Shared by the runtime (auto-init) and scripts/init-db.ts.
 */
export const SCHEMA_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS links (
    id            TEXT PRIMARY KEY,
    title         TEXT NOT NULL,
    url           TEXT NOT NULL UNIQUE,
    description   TEXT NOT NULL DEFAULT '',
    category      TEXT NOT NULL DEFAULT 'General',
    pinned        INTEGER NOT NULL DEFAULT 0 CHECK (pinned IN (0, 1)),
    created_at    INTEGER NOT NULL,
    updated_at    INTEGER NOT NULL,
    last_accessed INTEGER,
    access_count  INTEGER NOT NULL DEFAULT 0
  )`,

  `CREATE INDEX IF NOT EXISTS idx_links_last_accessed ON links (last_accessed DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_links_pinned ON links (pinned, updated_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_links_created_at ON links (created_at DESC)`,

  // External-content FTS5 table over the links table.
  `CREATE VIRTUAL TABLE IF NOT EXISTS links_fts USING fts5 (
    title,
    url,
    description,
    content='links',
    content_rowid='rowid',
    tokenize='unicode61'
  )`,

  // Triggers keep the FTS index in sync automatically.
  `CREATE TRIGGER IF NOT EXISTS links_ai AFTER INSERT ON links BEGIN
    INSERT INTO links_fts (rowid, title, url, description)
    VALUES (new.rowid, new.title, new.url, new.description);
  END`,

  `CREATE TRIGGER IF NOT EXISTS links_ad AFTER DELETE ON links BEGIN
    INSERT INTO links_fts (links_fts, rowid, title, url, description)
    VALUES ('delete', old.rowid, old.title, old.url, old.description);
  END`,

  `CREATE TRIGGER IF NOT EXISTS links_au AFTER UPDATE ON links BEGIN
    INSERT INTO links_fts (links_fts, rowid, title, url, description)
    VALUES ('delete', old.rowid, old.title, old.url, old.description);
    INSERT INTO links_fts (rowid, title, url, description)
    VALUES (new.rowid, new.title, new.url, new.description);
  END`,
]

/** Statements to drop everything (used by `init-db.ts --reset`). */
export const DROP_STATEMENTS: string[] = [
  `DROP TRIGGER IF EXISTS links_au`,
  `DROP TRIGGER IF EXISTS links_ad`,
  `DROP TRIGGER IF EXISTS links_ai`,
  `DROP TABLE IF EXISTS links_fts`,
  `DROP TABLE IF EXISTS links`,
]
