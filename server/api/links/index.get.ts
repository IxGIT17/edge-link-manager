import { getRecent, getPinned } from '~/server/utils/links.repo'
import { ok } from '~/server/utils/response'
import { PANEL_LIMIT } from '~/constants'
import type { LinksResponse } from '~/types/api'

/**
 * GET /api/links
 * Returns the two dashboard panels. `?section=recent|pinned&limit=` narrows it.
 */
export default defineEventHandler(async (event): Promise<{ data: LinksResponse }> => {
  const q = getQuery(event)
  const section = typeof q.section === 'string' ? q.section : undefined
  const limit = Math.min(Number(q.limit) || PANEL_LIMIT, 100)

  if (section === 'recent') {
    return ok({ recent: await getRecent(limit), pinned: [] })
  }
  if (section === 'pinned') {
    return ok({ recent: [], pinned: await getPinned(limit) })
  }

  const [recent, pinned] = await Promise.all([getRecent(limit), getPinned(limit)])
  return ok({ recent, pinned })
})
