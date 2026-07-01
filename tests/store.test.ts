import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useLinksStore } from '../stores/links'
import type { LinkRecord } from '../types/link'

function makeLink(over: Partial<LinkRecord> = {}): LinkRecord {
  return {
    id: over.id ?? crypto.randomUUID(),
    title: over.title ?? 'Test',
    url: over.url ?? 'https://test.com',
    description: over.description ?? '',
    category: over.category ?? 'General',
    pinned: over.pinned ?? false,
    created_at: over.created_at ?? Date.now(),
    updated_at: over.updated_at ?? Date.now(),
    last_accessed: over.last_accessed ?? null,
    access_count: over.access_count ?? 0,
  }
}

describe('useLinksStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
  })

  it('fetch loads recent and pinned panels', async () => {
    const recent = [makeLink({ title: 'R1' })]
    const pinned = [makeLink({ title: 'P1', pinned: true })]
    // @ts-expect-error inject global used by the store
    globalThis.$fetch = vi.fn().mockResolvedValue({ data: { recent, pinned } })

    const store = useLinksStore()
    await store.fetch()

    expect(store.recent).toHaveLength(1)
    expect(store.pinned).toHaveLength(1)
    expect(store.loading).toBe(false)
  })

  it('togglePin optimistically flips and reflows, then confirms', async () => {
    const link = makeLink({ id: 'a', title: 'A', pinned: false })
    const store = useLinksStore()
    store.recent = [link]
    store.pinned = []

    // @ts-expect-error inject global used by the store
    globalThis.$fetch = vi
      .fn()
      .mockResolvedValue({ data: { ...link, pinned: true, updated_at: Date.now() } })

    await store.togglePin('a')

    expect(store.byId('a')?.pinned).toBe(true)
    expect(store.pinned.some((l) => l.id === 'a')).toBe(true)
  })

  it('togglePin rolls back on error', async () => {
    const link = makeLink({ id: 'b', title: 'B', pinned: false })
    const store = useLinksStore()
    store.recent = [link]
    store.pinned = []

    // @ts-expect-error inject global used by the store
    globalThis.$fetch = vi.fn().mockRejectedValue(new Error('boom'))

    await expect(store.togglePin('b')).rejects.toThrow()
    // Rolled back to original state
    expect(store.byId('b')?.pinned).toBe(false)
    expect(store.pinned).toHaveLength(0)
  })

  it('remove optimistically deletes and rolls back on failure', async () => {
    const link = makeLink({ id: 'c' })
    const store = useLinksStore()
    store.recent = [link]

    // @ts-expect-error inject global used by the store
    globalThis.$fetch = vi.fn().mockRejectedValue(new Error('nope'))

    await expect(store.remove('c')).rejects.toThrow()
    expect(store.recent).toHaveLength(1) // restored
  })
})
