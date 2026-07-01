<script setup lang="ts">
import { computed, ref } from 'vue'
import { displayHost } from '~/utils/format'

const props = defineProps<{ url: string; title: string }>()

const host = computed(() => displayHost(props.url))
// Google's favicon service — small, cached, CDN-served.
const faviconSrc = computed(
  () => `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host.value)}&sz=64`,
)
const failed = ref(false)

const initial = computed(() => props.title.trim().charAt(0).toUpperCase() || '?')
</script>

<template>
  <div
    class="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-tile border border-line bg-surface-2"
  >
    <img
      v-if="!failed"
      :src="faviconSrc"
      :alt="`${title} icon`"
      width="20"
      height="20"
      loading="lazy"
      decoding="async"
      class="h-5 w-5"
      @error="failed = true"
    >
    <span v-else class="text-xs font-bold text-muted">{{ initial }}</span>
  </div>
</template>
