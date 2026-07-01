import { ref, onMounted, onBeforeUnmount } from 'vue'
import type { ApiSuccess, StatusResponse } from '~/types/api'

/** Poll /api/status for live header + footer telemetry, keeping a short history for sparklines. */
export function useLatency(intervalMs = 5000, historyLength = 24) {
  const status = ref<StatusResponse | null>(null)
  const latencyHistory = ref<number[]>([])
  const searchHistory = ref<number[]>([])
  const online = ref(true)
  let timer: ReturnType<typeof setInterval> | null = null

  async function poll() {
    try {
      const res = await $fetch<ApiSuccess<StatusResponse>>('/api/status')
      status.value = res.data
      online.value = res.data.db.healthy
      pushHistory(latencyHistory, res.data.metrics.latencyMs)
      pushHistory(searchHistory, res.data.metrics.searchMs)
    } catch {
      online.value = false
    }
  }

  function pushHistory(arr: typeof latencyHistory, value: number) {
    arr.value = [...arr.value, value].slice(-historyLength)
  }

  onMounted(() => {
    poll()
    timer = setInterval(poll, intervalMs)
  })
  onBeforeUnmount(() => {
    if (timer) clearInterval(timer)
  })

  return { status, latencyHistory, searchHistory, online, poll }
}
