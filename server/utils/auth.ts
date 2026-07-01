import {
  type H3Event,
  createError,
  getCookie,
  setCookie,
  deleteCookie,
} from 'h3'
import { fail } from './response'

// `useRuntimeConfig` is a Nitro-provided global at runtime (declared here so this
// module type-checks both under Nuxt and in standalone unit tests that stub it).
declare const useRuntimeConfig: () => { appPassword: string }

/**
 * Lightweight, Edge-safe write-auth.
 *
 * A single shared passcode (`APP_PASSWORD`) gates all write operations. On successful
 * login the server issues a signed, time-limited session token stored in an HttpOnly
 * cookie. Every write endpoint calls `assertAuthed(event)` which verifies the token's
 * HMAC signature and expiry — so writes are impossible without the password, even via
 * a direct API call.
 */

const COOKIE_NAME = 'elm_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 12 // 12 hours

function getSecret(): string {
  const config = useRuntimeConfig()
  // Sign with the password itself (plus a static salt) so no separate secret is required.
  const pw = config.appPassword
  if (!pw) {
    throw createError({
      statusCode: 500,
      statusMessage: 'APP_PASSWORD is not configured on the server.',
    })
  }
  return `elm.${pw}`
}

const encoder = new TextEncoder()

function bytesToHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

async function hmac(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message))
  return bytesToHex(sig)
}

/** Constant-time-ish string compare to avoid trivial timing leaks. */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

/** Validate a submitted password against APP_PASSWORD. */
export function checkPassword(password: string): boolean {
  const config = useRuntimeConfig()
  const expected = config.appPassword
  if (!expected) {
    throw createError({
      statusCode: 500,
      statusMessage: 'APP_PASSWORD is not configured on the server.',
    })
  }
  return typeof password === 'string' && safeEqual(password, expected)
}

/** Create a signed session token: `<expiry>.<hmac(expiry)>`. */
export async function createSessionToken(): Promise<string> {
  const expiry = String(Date.now() + SESSION_TTL_MS)
  const sig = await hmac(expiry, getSecret())
  return `${expiry}.${sig}`
}

/** Verify a session token's signature and expiry. */
export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false
  const [expiry, sig] = token.split('.')
  if (!expiry || !sig) return false
  if (Number(expiry) < Date.now()) return false
  const expected = await hmac(expiry, getSecret())
  return safeEqual(sig, expected)
}

/** Set the session cookie on the response. */
export function setSessionCookie(event: H3Event, token: string): void {
  setCookie(event, COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    path: '/',
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  })
}

export function clearSessionCookie(event: H3Event): void {
  deleteCookie(event, COOKIE_NAME, { path: '/' })
}

/** True if the request carries a valid session. */
export async function isAuthed(event: H3Event): Promise<boolean> {
  return verifySessionToken(getCookie(event, COOKIE_NAME))
}

/** Guard for write endpoints — throws 401 when not authenticated. */
export async function assertAuthed(event: H3Event): Promise<void> {
  if (!(await isAuthed(event))) {
    fail(401, 'UNAUTHORIZED', 'Authentication required to modify links')
  }
}
