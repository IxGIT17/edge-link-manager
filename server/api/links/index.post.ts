import { createLinkSchema } from '~/utils/validators'
import { insertLink, findByUrl } from '~/server/utils/links.repo'
import { ok, fail, readJson } from '~/server/utils/response'
import { enforceRateLimit } from '~/server/utils/rateLimit'
import { assertAuthed } from '~/server/utils/auth'
import type { LinkRecord } from '~/types/link'

/** POST /api/links — create a link. */
export default defineEventHandler(async (event): Promise<{ data: LinkRecord }> => {
  await assertAuthed(event)
  enforceRateLimit(event)

  const body = await readJson(event)
  const parsed = createLinkSchema.safeParse(body)
  if (!parsed.success) {
    return fail(400, 'VALIDATION', 'Invalid link payload', parsed.error.flatten())
  }

  const input = parsed.data
  const existing = await findByUrl(input.url)
  if (existing) {
    return fail(409, 'DUPLICATE_URL', 'A link with this URL already exists')
  }

  const created = await insertLink({
    id: crypto.randomUUID(),
    title: input.title,
    url: input.url,
    description: input.description,
    category: input.category,
    pinned: input.pinned,
    now: Date.now(),
  })

  setResponseStatus(event, 201)
  return ok(created)
})
