import { idParamSchema, updateLinkSchema } from '~/utils/validators'
import { getById, findByUrl, updateLink } from '~/server/utils/links.repo'
import { ok, fail, readJson } from '~/server/utils/response'
import { enforceRateLimit } from '~/server/utils/rateLimit'
import { assertAuthed } from '~/server/utils/auth'
import type { LinkRecord } from '~/types/link'

/** PUT /api/links/:id — update a link. */
export default defineEventHandler(async (event): Promise<{ data: LinkRecord }> => {
  await assertAuthed(event)
  enforceRateLimit(event)

  const params = idParamSchema.safeParse({ id: getRouterParam(event, 'id') })
  if (!params.success) return fail(400, 'VALIDATION', 'Invalid id')

  const body = await readJson(event)
  const parsed = updateLinkSchema.safeParse(body)
  if (!parsed.success) {
    return fail(400, 'VALIDATION', 'Invalid update payload', parsed.error.flatten())
  }

  const existing = await getById(params.data.id)
  if (!existing) return fail(404, 'NOT_FOUND', 'Link not found')

  // Guard against colliding with another link's URL.
  if (parsed.data.url && parsed.data.url !== existing.url) {
    const clash = await findByUrl(parsed.data.url)
    if (clash && clash.id !== existing.id) {
      return fail(409, 'DUPLICATE_URL', 'Another link already uses this URL')
    }
  }

  const updated = await updateLink(params.data.id, parsed.data, Date.now())
  if (!updated) return fail(404, 'NOT_FOUND', 'Link not found')
  return ok(updated)
})
