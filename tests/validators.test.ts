import { describe, it, expect } from 'vitest'
import { createLinkSchema, updateLinkSchema, searchQuerySchema } from '../utils/validators'

describe('createLinkSchema', () => {
  it('accepts a valid link and normalizes the URL', () => {
    const result = createLinkSchema.safeParse({
      title: '  My   Site ',
      url: 'example.com',
      description: 'A  site',
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.title).toBe('My Site')
      expect(result.data.url).toBe('https://example.com/')
      expect(result.data.category).toBe('General')
      expect(result.data.pinned).toBe(false)
    }
  })

  it('rejects a missing title', () => {
    const result = createLinkSchema.safeParse({ title: '', url: 'https://x.com' })
    expect(result.success).toBe(false)
  })

  it('rejects a javascript: URL (XSS vector)', () => {
    const result = createLinkSchema.safeParse({
      title: 'evil',
      url: 'javascript:alert(1)',
    })
    expect(result.success).toBe(false)
  })

  it('rejects a data: URL', () => {
    const result = createLinkSchema.safeParse({
      title: 'evil',
      url: 'data:text/html,<script>alert(1)</script>',
    })
    expect(result.success).toBe(false)
  })
})

describe('updateLinkSchema', () => {
  it('requires at least one field', () => {
    const result = updateLinkSchema.safeParse({})
    expect(result.success).toBe(false)
  })

  it('allows a partial pinned update', () => {
    const result = updateLinkSchema.safeParse({ pinned: true })
    expect(result.success).toBe(true)
  })
})

describe('searchQuerySchema', () => {
  it('defaults q to empty string', () => {
    const result = searchQuerySchema.safeParse({})
    expect(result.success).toBe(true)
    if (result.success) expect(result.data.q).toBe('')
  })
})
