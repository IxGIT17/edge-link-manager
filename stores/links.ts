import { defineStore } from 'pinia'
import type { LinkRecord, CreateLinkInput, UpdateLinkInput } from '~/types/link'
import type { ApiSuccess, LinksResponse } from '~/types/api'

/**
 * Typed access to Nuxt's global `$fetch` (ofetch). Referenced via globalThis so it
 * resolves at runtime under Nuxt and can be mocked in unit tests without Nuxt's
 * auto-import types being in scope for this module.
 */
type FetchFn = <T>(url: string, opts?: Record<string, unknown>) => Promise<T>
const api: FetchFn = (url, opts) =>
  (globalThis as unknown as { $fetch: FetchFn }).$fetch(url, opts)

interface LinksState {
  recent: LinkRecord[]
  pinned: LinkRecord[]
  loading: boolean
  error: string | null
  lastFetched: number | null
}

/** How long cached lists stay fresh before a background revalidation (ms). */
const STALE_MS = 30_000

export const useLinksStore = defineStore('links', {
  state: (): LinksState => ({
    recent: [],
    pinned: [],
    loading: false,
    error: null,
    lastFetched: null,
  }),

  getters: {
    isStale: (state) => !state.lastFetched || Date.now() - state.lastFetched > STALE_MS,
    byId: (state) => (id: string) =>
      state.recent.find((l) => l.id === id) ?? state.pinned.find((l) => l.id === id) ?? null,
  },

  actions: {
    /** Load both panels. `force` bypasses the freshness cache. */
    async fetch(force = false) {
      if (!force && !this.isStale && this.lastFetched) return
      this.loading = true
      this.error = null
      try {
        const res = await api<ApiSuccess<LinksResponse>>('/api/links')
        this.recent = res.data.recent
        this.pinned = res.data.pinned
        this.lastFetched = Date.now()
      } catch (err) {
        this.error = errorMessage(err)
      } finally {
        this.loading = false
      }
    },

    /** Revalidate quietly in the background (no loading flag flip). */
    async revalidate() {
      try {
        const res = await api<ApiSuccess<LinksResponse>>('/api/links')
        this.recent = res.data.recent
        this.pinned = res.data.pinned
        this.lastFetched = Date.now()
      } catch {
        // Silent — keep showing cached data.
      }
    },

    async create(input: CreateLinkInput) {
      this.error = null
      try {
        const res = await api<ApiSuccess<LinkRecord>>('/api/links', {
          method: 'POST',
          body: input,
        })
        // Insert into the correct panel(s) optimistically-consistent with server.
        if (res.data.pinned) this.pinned.unshift(res.data)
        this.recent.unshift(res.data)
        return res.data
      } catch (err) {
        this.error = errorMessage(err)
        throw err
      }
    },

    async update(id: string, input: UpdateLinkInput) {
      const snapshot = this.snapshot()
      // Optimistic
      this.patchLocal(id, input)
      try {
        const res = await api<ApiSuccess<LinkRecord>>(`/api/links/${id}`, {
          method: 'PUT',
          body: input,
        })
        this.replaceLocal(res.data)
        return res.data
      } catch (err) {
        this.restore(snapshot)
        this.error = errorMessage(err)
        throw err
      }
    },

    async remove(id: string) {
      const snapshot = this.snapshot()
      // Optimistic removal
      this.recent = this.recent.filter((l) => l.id !== id)
      this.pinned = this.pinned.filter((l) => l.id !== id)
      try {
        await api(`/api/links/${id}`, { method: 'DELETE' })
      } catch (err) {
        this.restore(snapshot)
        this.error = errorMessage(err)
        throw err
      }
    },

    async togglePin(id: string) {
      const current = this.byId(id)
      if (!current) return
      const nextPinned = !current.pinned
      const snapshot = this.snapshot()
      // Optimistic
      this.patchLocal(id, { pinned: nextPinned })
      this.reflowPinned()
      try {
        const res = await api<ApiSuccess<LinkRecord>>(`/api/links/${id}/pin`, {
          method: 'PATCH',
          body: { pinned: nextPinned },
        })
        this.replaceLocal(res.data)
        this.reflowPinned()
      } catch (err) {
        this.restore(snapshot)
        this.error = errorMessage(err)
        throw err
      }
    },

    /** Record an access; optimistic bump then background revalidate. */
    async recordAccess(id: string) {
      const now = Date.now()
      this.patchLocal(id, {} as UpdateLinkInput)
      const link = this.byId(id)
      if (link) link.last_accessed = now
      try {
        await api(`/api/links/${id}/access`, { method: 'PATCH' })
        this.revalidate()
      } catch {
        // Non-critical; ignore.
      }
    },

    // --- local helpers ---
    snapshot() {
      return {
        recent: this.recent.map((l) => ({ ...l })),
        pinned: this.pinned.map((l) => ({ ...l })),
      }
    },
    restore(s: { recent: LinkRecord[]; pinned: LinkRecord[] }) {
      this.recent = s.recent
      this.pinned = s.pinned
    },
    patchLocal(id: string, input: Partial<LinkRecord>) {
      for (const list of [this.recent, this.pinned]) {
        const item = list.find((l) => l.id === id)
        if (item) Object.assign(item, input)
      }
    },
    replaceLocal(link: LinkRecord) {
      this.recent = this.recent.map((l) => (l.id === link.id ? link : l))
      this.pinned = this.pinned.map((l) => (l.id === link.id ? link : l))
    },
    /** Keep the pinned panel consistent with each item's pinned flag. */
    reflowPinned() {
      const all = new Map<string, LinkRecord>()
      for (const l of [...this.recent, ...this.pinned]) all.set(l.id, l)
      this.pinned = [...all.values()]
        .filter((l) => l.pinned)
        .sort((a, b) => b.updated_at - a.updated_at)
    },
  },
})

function errorMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'data' in err) {
    const data = (err as { data?: { data?: { message?: string }; message?: string } }).data
    return data?.data?.message || data?.message || 'Request failed'
  }
  return err instanceof Error ? err.message : 'Request failed'
}
