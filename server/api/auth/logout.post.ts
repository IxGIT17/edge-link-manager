import { clearSessionCookie } from '~/server/utils/auth'
import { ok } from '~/server/utils/response'

/** POST /api/auth/logout — clear the session cookie. */
export default defineEventHandler((event): { data: { authenticated: false } } => {
  clearSessionCookie(event)
  return ok({ authenticated: false as const })
})
