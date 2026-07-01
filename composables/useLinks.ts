import { watch } from 'vue'
import { useOnline } from '@vueuse/core'
import { useLinksStore } from '~/stores/links'

/**
 * Thin convenience wrapper around the links store: exposes the store plus
 * offline detection and automatic revalidation when connectivity returns.
 */
export function useLinks() {
  const store = useLinksStore()
  const online = useOnline()

  // Re-sync when the browser comes back online.
  watch(online, (isOnline, wasOnline) => {
    if (isOnline && !wasOnline) store.revalidate()
  })

  return { store, online }
}
