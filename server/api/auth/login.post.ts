import { z } from 'zod'
import { checkPassword, createSessionToken, setSessionCookie } from '~/server/utils/auth'
import { ok, fail, readJson } from '~/server/utils/response'
import { enforceRateLimit } from '~/server/utils/rateLimit'

const bodySchema = z.object({ password: z.string().min(1).max(200) })

/** POST /api/auth/login — exchange the passcode for a session cookie. */
export default defineEventHandler(async (event): Promise<{ data: { authenticated: true } }> => {
  // Rate limit to slow brute-force attempts.
  enforceRateLimit(event)

  const parsed = bodySchema.safeParse(await readJson(event))
  if (!parsed.success) return fail(400, 'VALIDATION', 'Password is required')

  if (!checkPassword(parsed.data.password)) {
    return fail(401, 'INVALID_PASSWORD', 'Incorrect password')
  }

  const token = await createSessionToken()
  setSessionCookie(event, token)
  return ok({ authenticated: true as const })
})
