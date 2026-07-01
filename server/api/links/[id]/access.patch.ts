import { idParamSchema } from '~/utils/validators'
import { recordAccess } from '~/server/utils/links.repo'
import { ok, fail } from '~/server/utils/response'

/** PATCH /api/links/:id/access — bump last_accessed + access_count. */
export default defineEventHandler(async (event): Promise<{ data: { id: string; last_accessed: number } }> => {
  const params = idParamSchema.safeParse({ id: getRouterParam(event, 'id') })
  if (!params.success) return fail(400, 'VALIDATION', 'Invalid id')

  const now = Date.now()
  const updated = await recordAccess(params.data.id, now)
  if (!updated) return fail(404, 'NOT_FOUND', 'Link not found')

  return ok({ id: updated.id, last_accessed: updated.last_accessed ?? now })
})
