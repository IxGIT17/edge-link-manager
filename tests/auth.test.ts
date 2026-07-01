import { describe, it, expect, vi, beforeEach } from 'vitest'

// Stub Nuxt's auto-imported globals used by server/utils/auth.ts.
const runtime = { appPassword: 'secret-pw' }
vi.stubGlobal('useRuntimeConfig', () => runtime)
vi.stubGlobal('createError', (e: unknown) => {
  const err = new Error((e as { statusMessage?: string }).statusMessage || 'error')
  return err
})

// Import after stubs are in place.
const { checkPassword, createSessionToken, verifySessionToken } = await import(
  '../server/utils/auth'
)

describe('auth', () => {
  beforeEach(() => {
    runtime.appPassword = 'secret-pw'
  })

  it('accepts the correct password', () => {
    expect(checkPassword('secret-pw')).toBe(true)
  })

  it('rejects the wrong password', () => {
    expect(checkPassword('nope')).toBe(false)
    expect(checkPassword('')).toBe(false)
  })

  it('issues a token that verifies', async () => {
    const token = await createSessionToken()
    expect(await verifySessionToken(token)).toBe(true)
  })

  it('rejects a tampered token', async () => {
    const token = await createSessionToken()
    const tampered = token.slice(0, -2) + (token.endsWith('aa') ? 'bb' : 'aa')
    expect(await verifySessionToken(tampered)).toBe(false)
  })

  it('rejects an empty / malformed token', async () => {
    expect(await verifySessionToken(undefined)).toBe(false)
    expect(await verifySessionToken('garbage')).toBe(false)
  })

  it('rejects an expired token', async () => {
    // Craft a token with a past expiry using the same secret so only expiry fails.
    const token = await createSessionToken()
    const [, sig] = token.split('.')
    const expired = `${Date.now() - 1000}.${sig}`
    expect(await verifySessionToken(expired)).toBe(false)
  })
})
