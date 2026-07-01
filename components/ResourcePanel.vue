<script setup lang="ts">
import type { LinkRecord } from '~/types/link'

defineProps<{
  title: string
  icon: 'clock' | 'pin'
  links: LinkRecord[]
  showStar?: boolean
  loading?: boolean
  emptyText?: string
}>()

const emit = defineEmits<{
  open: [link: LinkRecord]
  togglePin: [link: LinkRecord]
  edit: [link: LinkRecord]
  remove: [link: LinkRecord]
  viewAll: []
}>()
</script>

<template>
  <section class="rounded-card border border-line bg-surface shadow-card">
    <!-- Header -->
    <div class="flex items-center justify-between border-b-2 border-brand px-4 py-3">
      <div class="flex items-center gap-2">
        <span class="text-brand">
          <svg v-if="icon === 'clock'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
          <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5M9 10.8V4h6v6.8l2 3.2H7l2-3.2Z" /></svg>
        </span>
        <h2 class="text-sm font-bold uppercase tracking-wide text-content">{{ title }}</h2>
      </div>
      <button
        type="button"
        class="flex items-center gap-1 text-xs font-semibold text-brand hoverable hover:underline"
        @click="emit('viewAll')"
      >
        VIEW ALL
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6" /></svg>
      </button>
    </div>

    <!-- Body -->
    <div class="px-2 py-1">
      <template v-if="loading">
        <div v-for="n in 6" :key="n" class="flex items-center gap-3 px-2 py-3">
          <div class="h-9 w-9 animate-pulse rounded-tile bg-surface-2" />
          <div class="flex-1 space-y-2">
            <div class="h-3 w-2/5 animate-pulse rounded bg-surface-2" />
            <div class="h-2 w-1/4 animate-pulse rounded bg-surface-2" />
          </div>
        </div>
      </template>

      <template v-else-if="links.length">
        <LinkRow
          v-for="link in links"
          :key="link.id"
          :link="link"
          :show-star="showStar"
          @open="emit('open', $event)"
          @toggle-pin="emit('togglePin', $event)"
          @edit="emit('edit', $event)"
          @remove="emit('remove', $event)"
        />
      </template>

      <p v-else class="px-2 py-10 text-center text-sm text-muted">
        {{ emptyText || 'No links yet.' }}
      </p>
    </div>
  </section>
</template>
