<script setup lang="ts">
import { computed } from 'vue'
import { displayHost, timeAgo } from '~/utils/format'
import type { LinkRecord } from '~/types/link'

const props = defineProps<{
  link: LinkRecord
  showStar?: boolean
}>()

const emit = defineEmits<{
  open: [link: LinkRecord]
  togglePin: [link: LinkRecord]
  edit: [link: LinkRecord]
  remove: [link: LinkRecord]
}>()

const host = computed(() => displayHost(props.link.url))
const accessed = computed(() => timeAgo(props.link.last_accessed))

function open() {
  emit('open', props.link)
  window.open(props.link.url, '_blank', 'noopener,noreferrer')
}
</script>

<template>
  <div
    class="group flex items-center gap-3 border-b border-line px-2 py-3 last:border-b-0 hoverable hover:bg-surface-2"
  >
    <!-- Star (pinned panel) -->
    <button
      v-if="showStar"
      type="button"
      class="shrink-0 text-brand hoverable hover:scale-110"
      :aria-label="link.pinned ? 'Unpin' : 'Pin'"
      @click="emit('togglePin', link)"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" :fill="link.pinned ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z" /></svg>
    </button>

    <AppIcon :url="link.url" :title="link.title" />

    <!-- Title + host -->
    <button type="button" class="min-w-0 flex-1 text-left" @click="open">
      <p class="truncate text-sm font-semibold text-content group-hover:text-brand">
        {{ link.title }}
      </p>
      <p class="truncate text-xs text-muted">{{ host }}</p>
    </button>

    <!-- Time -->
    <span class="shrink-0 whitespace-nowrap text-xs font-medium text-brand">{{ accessed }}</span>

    <!-- Actions -->
    <div class="flex shrink-0 items-center gap-1 border-l border-line pl-2">
      <button
        type="button"
        class="flex h-7 w-7 items-center justify-center rounded-tile text-muted opacity-0 hoverable hover:bg-surface hover:text-content group-hover:opacity-100"
        aria-label="Edit link"
        @click="emit('edit', link)"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
      </button>
      <button
        type="button"
        class="flex h-7 w-7 items-center justify-center rounded-tile text-muted opacity-0 hoverable hover:bg-danger/10 hover:text-danger group-hover:opacity-100"
        aria-label="Delete link"
        @click="emit('remove', link)"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" /></svg>
      </button>
      <button
        type="button"
        class="flex h-7 w-7 items-center justify-center rounded-tile text-muted hoverable hover:text-brand"
        aria-label="Open link"
        @click="open"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3" /></svg>
      </button>
    </div>
  </div>
</template>
