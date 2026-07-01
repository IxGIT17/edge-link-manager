<script setup lang="ts">
import { computed } from 'vue'
import { APP_NAME, APP_TAGLINE } from '~/constants'
import type { StatusResponse } from '~/types/api'

const props = defineProps<{
  status: StatusResponse | null
  latencyHistory: number[]
  online: boolean
  authenticated: boolean
}>()

defineEmits<{ login: []; logout: [] }>()

const config = useRuntimeConfig()
const repoUrl = config.public.repoUrl

const latency = computed(() => (props.status ? `${props.status.metrics.latencyMs}ms` : '—'))
const region = computed(() => props.status?.db.region ?? '—')
const uptime = computed(() =>
  props.status ? `${props.status.metrics.uptimePct.toFixed(2)}%` : '—',
)
const dbHealthy = computed(() => props.online && (props.status?.db.healthy ?? false))
</script>

<template>
  <header class="border-b border-line bg-surface">
    <div class="mx-auto flex max-w-7xl flex-wrap items-center gap-y-4 px-4 py-3 sm:px-6">
      <!-- Brand -->
      <div class="flex items-center gap-3 pr-6">
        <div class="flex h-10 w-10 items-center justify-center rounded-tile bg-brand/10 text-brand">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
            <path d="M12 3 3 8l9 5 9-5-9-5Z" />
            <path d="m3 13 9 5 9-5" />
          </svg>
        </div>
        <div>
          <h1 class="text-base font-extrabold tracking-tight text-content">
            {{ APP_NAME.toUpperCase() }}
          </h1>
          <p class="text-xs text-muted">{{ APP_TAGLINE }}</p>
        </div>
      </div>

      <!-- Telemetry -->
      <div class="flex flex-1 flex-wrap items-stretch divide-x divide-line border-l border-line pl-6">
        <HeaderMetric label="AVG LATENCY" :value="latency" value-class="text-ok" sub="Turso Edge">
          <template #chart>
            <Sparkline :values="latencyHistory" class="text-ok" variant="line" />
          </template>
        </HeaderMetric>

        <HeaderMetric label="REGION" :value="region" sub="Replicated">
          <template #sub-icon>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20Z" /></svg>
          </template>
        </HeaderMetric>

        <HeaderMetric
          label="DB STATUS"
          :value="dbHealthy ? 'Healthy' : 'Down'"
          :value-class="dbHealthy ? 'text-ok' : 'text-danger'"
          sub="Turso libSQL"
        >
          <template #chart>
            <span class="h-2 w-2 rounded-full" :class="dbHealthy ? 'bg-ok' : 'bg-danger'" />
          </template>
        </HeaderMetric>

        <HeaderMetric label="UPTIME" :value="uptime" value-class="text-ok" sub="Last 30 days" />
      </div>

      <!-- Actions -->
      <div class="ml-auto flex items-center gap-2 pl-6">
        <!-- GitHub repository -->
        <a
          :href="repoUrl"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View source on GitHub"
          title="View source on GitHub"
          class="flex h-9 w-9 items-center justify-center rounded-tile border border-line bg-surface text-muted hoverable hover:text-content"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.04 1.78 2.73 1.27 3.4.97.1-.76.4-1.27.74-1.56-2.56-.29-5.26-1.28-5.26-5.7 0-1.26.45-2.29 1.2-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.2 1.18a11 11 0 0 1 5.82 0c2.22-1.5 3.19-1.18 3.19-1.18.63 1.59.23 2.76.11 3.05.75.81 1.2 1.84 1.2 3.1 0 4.43-2.7 5.4-5.28 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z" /></svg>
        </a>
        <!-- Lock / unlock (write auth) -->
        <button
          type="button"
          :aria-label="authenticated ? 'Lock (log out)' : 'Unlock to edit'"
          :title="authenticated ? 'Authenticated — click to lock' : 'Locked — click to authenticate'"
          class="flex h-9 w-9 items-center justify-center rounded-tile border border-line bg-surface hoverable"
          :class="authenticated ? 'text-ok hover:text-ok' : 'text-muted hover:text-content'"
          @click="authenticated ? $emit('logout') : $emit('login')"
        >
          <svg v-if="authenticated" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 9.9-1" /></svg>
          <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
        </button>
        <ThemeToggle />
      </div>
    </div>
  </header>
</template>
