import { idParamSchema } from '~/utils/validators'
import { deleteLink } from '~/server/utils/links.repo'
import { ok, fail } from '~/server/utils/response'
import { enforceRateLimit } from '~/server/utils/rateLimit'
import { assertAuthed } from '~/server/utils/auth'

/** DELETE /api/links/:id */
export default defineEventHandler(async (event): Promise<{ data: { id: string } }> => {
  await assertAuthed(event)
  enforceRateLimit(event)

  const params = idParamSchema.safeParse({ id: getRouterParam(event, 'id') })
  if (!params.success) return fail(400, 'VALIDATION', 'Invalid id')

  const deleted = await deleteLink(params.data.id)
  if (!deleted) return fail(404, 'NOT_FOUND', 'Link not found')

  return ok({ id: params.data.id })
})
