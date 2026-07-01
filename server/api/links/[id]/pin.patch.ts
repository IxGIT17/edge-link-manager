import { idParamSchema, pinSchema } from '~/utils/validators'
import { setPinned, getById } from '~/server/utils/links.repo'
import { ok, fail, readJson } from '~/server/utils/response'
import { enforceRateLimit } from '~/server/utils/rateLimit'
import { assertAuthed } from '~/server/utils/auth'
import type { LinkRecord } from '~/types/link'

/** PATCH /api/links/:id/pin — toggle/set pinned state. */
export default defineEventHandler(async (event): Promise<{ data: LinkRecord }> => {
  await assertAuthed(event)
  enforceRateLimit(event)

  const params = idParamSchema.safeParse({ id: getRouterParam(event, 'id') })
  if (!params.success) return fail(400, 'VALIDATION', 'Invalid id')

  const body = await readJson(event)
  const parsed = pinSchema.safeParse(body)
  if (!parsed.success) return fail(400, 'VALIDATION', 'Expected { pinned: boolean }')

  const existing = await getById(params.data.id)
  if (!existing) return fail(404, 'NOT_FOUND', 'Link not found')

  const updated = await setPinned(params.data.id, parsed.data.pinned, Date.now())
  if (!updated) return fail(404, 'NOT_FOUND', 'Link not found')
  return ok(updated)
})
