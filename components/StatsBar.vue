<script setup lang="ts">
import { computed } from 'vue'
import { formatBytes, timeAgo } from '~/utils/format'
import type { StatusResponse } from '~/types/api'

const props = defineProps<{
  status: StatusResponse | null
  searchHistory: number[]
}>()

const m = computed(() => props.status?.metrics)

const storagePct = computed(() => {
  if (!m.value) return 0
  return Math.min(100, Math.round((m.value.storageBytes / m.value.storageLimitBytes) * 100))
})
const storageValue = computed(() => (m.value ? formatBytes(m.value.storageBytes) : '—'))
const storageLimit = computed(() => (m.value ? formatBytes(m.value.storageLimitBytes) : ''))
const lastSync = computed(() => (m.value ? timeAgo(m.value.lastSyncAt) : '—'))
</script>

<template>
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
    <!-- Total links -->
    <StatCard label="Total Links" :value="m ? String(m.totalLinks) : '—'" sub="From last month">
      <template #value-extra>
        <span class="pb-0.5 text-xs font-semibold text-ok">▲ 12%</span>
      </template>
      <template #badge>
        <span class="flex h-8 w-8 items-center justify-center rounded-tile bg-brand/10 text-brand">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" /></svg>
        </span>
      </template>
    </StatCard>

    <!-- Storage used -->
    <StatCard label="Storage Used" :value="storageValue.split(' ')[0]" :unit="storageValue.split(' ')[1]" :sub="`of ${storageLimit}`">
      <template #badge>
        <span class="flex h-8 w-8 items-center justify-center rounded-tile bg-ok/10 text-ok">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></svg>
        </span>
      </template>
      <template #chart>
        <div class="flex items-center gap-2">
          <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
            <div class="h-full rounded-full bg-brand" :style="{ width: `${storagePct}%` }" />
          </div>
          <span class="text-[11px] font-semibold text-muted">{{ storagePct }}%</span>
        </div>
      </template>
    </StatCard>

    <!-- Search speed -->
    <StatCard
      label="Search Speed"
      :value="m ? `${m.searchMs}ms` : '—'"
      value-class="text-ok"
      sub="FTS5 Full Text Search"
    >
      <template #chart>
        <Sparkline :values="searchHistory.length ? searchHistory : [3, 5, 4, 8, 6, 9, 5, 7]" class="text-ok" variant="bars" :width="150" :height="26" />
      </template>
    </StatCard>

    <!-- Edge reads -->
    <StatCard
      label="Edge Reads"
      :value="m ? `${m.edgeReadsPct}%` : '—'"
      value-class="text-accent"
      sub="From Edge"
    >
      <template #chart>
        <div class="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
          <div class="h-full rounded-full bg-accent" :style="{ width: `${m?.edgeReadsPct ?? 0}%` }" />
        </div>
      </template>
    </StatCard>

    <!-- Last sync -->
    <StatCard label="Last Sync" :value="lastSync" value-class="text-ok" sub="All nodes healthy">
      <template #badge>
        <span class="flex h-8 w-8 items-center justify-center rounded-tile bg-ok/10 text-ok">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 4 5v6c0 5 3.4 8.5 8 10 4.6-1.5 8-5 8-10V5l-8-3Z" /><path d="m9 12 2 2 4-4" /></svg>
        </span>
      </template>
    </StatCard>
  </div>
</template>
