import { describe, it, expect } from 'vitest'
import { formatBytes, displayHost, timeAgo } from '../utils/format'

describe('formatBytes', () => {
  it('formats bytes, KB and MB', () => {
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(2048)).toBe('2.0 KB')
    expect(formatBytes(2.4 * 1024 * 1024)).toBe('2.4 MB')
  })
})

describe('displayHost', () => {
  it('extracts host from a URL', () => {
    expect(displayHost('https://dash.cloudflare.com/x')).toBe('dash.cloudflare.com')
  })
  it('falls back gracefully on bad input', () => {
    expect(displayHost('not a url')).toBe('not a url')
  })
})

describe('timeAgo', () => {
  const now = 1_000_000_000_000
  it('handles null as never', () => {
    expect(timeAgo(null, now)).toBe('never')
  })
  it('formats minutes and hours', () => {
    expect(timeAgo(now - 2 * 60_000, now)).toBe('2m ago')
    expect(timeAgo(now - 3 * 3_600_000, now)).toBe('3h ago')
  })
  it('formats just now for very recent', () => {
    expect(timeAgo(now - 1000, now)).toBe('just now')
  })
})
