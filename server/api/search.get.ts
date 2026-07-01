import { searchQuerySchema } from '~/utils/validators'
import { toFtsQuery } from '~/utils/sanitize'
import { search, getRecent } from '~/server/utils/links.repo'
import { ok, fail } from '~/server/utils/response'
import { SEARCH_LIMIT } from '~/constants'
import type { SearchResponse } from '~/types/api'

/**
 * GET /api/search?q=...
 * FTS5 ranked search. Empty query returns recent links (no error).
 */
export default defineEventHandler(async (event): Promise<{ data: SearchResponse }> => {
  const parsed = searchQuerySchema.safeParse(getQuery(event))
  if (!parsed.success) return fail(400, 'VALIDATION', 'Invalid query')

  const q = parsed.data.q
  const ftsExpr = toFtsQuery(q)
  const start = Date.now()

  // Empty / non-searchable input → recent links.
  if (!ftsExpr) {
    const recent = await getRecent(SEARCH_LIMIT)
    return ok({ results: recent, query: q, count: recent.length, tookMs: Date.now() - start })
  }

  let results
  try {
    results = await search(ftsExpr, SEARCH_LIMIT)
  } catch {
    // Malformed FTS expression despite sanitizing → treat as no results, not a 500.
    results = []
  }

  return ok({ results, query: q, count: results.length, tookMs: Date.now() - start })
})
