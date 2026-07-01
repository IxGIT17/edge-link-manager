/** A saved link/resource. Mirrors the `links` table. */
export interface LinkRecord {
  id: string
  title: string
  url: string
  description: string
  category: string
  pinned: boolean
  created_at: number
  updated_at: number
  last_accessed: number | null
  access_count: number
}

/** Raw row shape as returned by libSQL (integers for booleans). */
export interface LinkRow {
  id: string
  title: string
  url: string
  description: string
  category: string
  pinned: number
  created_at: number
  updated_at: number
  last_accessed: number | null
  access_count: number
}

export type LinkSection = 'recent' | 'pinned'

/** Payload to create a link. */
export interface CreateLinkInput {
  title: string
  url: string
  description?: string
  category?: string
  pinned?: boolean
}

/** Payload to update a link (all optional). */
export interface UpdateLinkInput {
  title?: string
  url?: string
  description?: string
  category?: string
  pinned?: boolean
}
