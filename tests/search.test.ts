import { describe, it, expect } from 'vitest'
import { toFtsQuery, sanitizeUrl, normalizeText } from '../utils/sanitize'

describe('toFtsQuery', () => {
  it('returns empty for blank input', () => {
    expect(toFtsQuery('')).toBe('')
    expect(toFtsQuery('   ')).toBe('')
  })

  it('adds a prefix wildcard to the last bare token (partial words)', () => {
    expect(toFtsQuery('git')).toBe('git*')
    expect(toFtsQuery('github repo')).toBe('github repo*')
  })

  it('preserves quoted phrases', () => {
    expect(toFtsQuery('"database console"')).toBe('"database console"')
  })

  it('mixes phrase and prefix token', () => {
    expect(toFtsQuery('"prod server" dash')).toBe('"prod server" dash*')
  })

  it('strips FTS operator characters that would break the query', () => {
    // Special characters removed; still produces a safe expression.
    const out = toFtsQuery('foo* (bar) -baz')
    expect(out).not.toContain('(')
    expect(out).not.toContain(')')
    expect(out).not.toContain('-')
  })

  it('does not throw on only special characters', () => {
    expect(() => toFtsQuery('***')).not.toThrow()
    expect(toFtsQuery('***')).toBe('')
  })
})

describe('sanitizeUrl', () => {
  it('adds https to bare domains', () => {
    expect(sanitizeUrl('vercel.com')).toBe('https://vercel.com/')
  })
  it('keeps valid https urls', () => {
    expect(sanitizeUrl('https://github.com/a/b')).toBe('https://github.com/a/b')
  })
  it('rejects javascript: urls', () => {
    expect(sanitizeUrl('javascript:alert(1)')).toBeNull()
  })
  it('rejects empty input', () => {
    expect(sanitizeUrl('   ')).toBeNull()
  })
})

describe('normalizeText', () => {
  it('collapses whitespace and trims', () => {
    expect(normalizeText('  a   b\tc\n')).toBe('a b c')
  })
})
