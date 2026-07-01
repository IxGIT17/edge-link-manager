import { isAuthed } from '~/server/utils/auth'
import { ok } from '~/server/utils/response'

/** GET /api/auth/status — whether the current request is authenticated for writes. */
export default defineEventHandler(async (event): Promise<{ data: { authenticated: boolean } }> => {
  return ok({ authenticated: await isAuthed(event) })
})
