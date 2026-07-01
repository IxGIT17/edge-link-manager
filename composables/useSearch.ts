import { ref, watch } from 'vue'
import { refDebounced } from '@vueuse/core'
import { SEARCH_DEBOUNCE_MS } from '~/constants'
import type { LinkRecord } from '~/types/link'
import type { ApiSuccess, SearchResponse } from '~/types/api'

/**
 * Search-as-you-type with a 150ms debounce and request cancellation:
 * a newer keystroke aborts the in-flight request for the previous query.
 */
export function useSearch() {
  const queryText = ref('')
  const debounced = refDebounced(queryText, SEARCH_DEBOUNCE_MS)

  const results = ref<LinkRecord[]>([])
  const isSearching = ref(false)
  const tookMs = ref(0)
  const active = ref(false) // true when a non-empty query is being shown

  let controller: AbortController | null = null

  async function run(q: string) {
    // Cancel any previous in-flight request.
    controller?.abort()
    controller = new AbortController()

    active.value = q.trim().length > 0
    isSearching.value = true
    try {
      const res = await $fetch<ApiSuccess<SearchResponse>>('/api/search', {
        params: { q },
        signal: controller.signal,
      })
      results.value = res.data.results
      tookMs.value = res.data.tookMs
    } catch (err) {
      // Ignore aborts (superseded query); surface nothing for others.
      if ((err as { name?: string })?.name !== 'AbortError') {
        results.value = []
      }
    } finally {
      isSearching.value = false
    }
  }

  watch(debounced, (q) => {
    run(q)
  })

  function clear() {
    queryText.value = ''
    active.value = false
    results.value = []
  }

  return { queryText, results, isSearching, tookMs, active, clear, run }
}
