<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useMagicKeys, whenever } from '@vueuse/core'

const model = defineModel<string>({ default: '' })
const inputRef = ref<HTMLInputElement | null>(null)

// Cmd/Ctrl-K focuses the search input (matches the CTRL K chip in the image).
const keys = useMagicKeys({
  passive: false,
  onEventFired(e) {
    if (e.key === 'k' && (e.metaKey || e.ctrlKey) && e.type === 'keydown') e.preventDefault()
  },
})
whenever(keys['Meta+K'], () => inputRef.value?.focus())
whenever(keys['Ctrl+K'], () => inputRef.value?.focus())

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    model.value = ''
    inputRef.value?.blur()
  }
}

// Detect platform for the shortcut label.
const isMac = ref(false)
onMounted(() => {
  isMac.value = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
  window.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

// keep watch import used (no-op guard against tree-shaking removing side-effect)
watch(model, () => {})
</script>

<template>
  <div
    class="flex items-center gap-3 rounded-card border-2 border-brand/60 bg-surface px-4 py-3 shadow-card focus-within:border-brand"
  >
    <svg class="shrink-0 text-muted" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
    <input
      ref="inputRef"
      v-model="model"
      type="search"
      autocomplete="off"
      spellcheck="false"
      aria-label="Search links"
      placeholder="Google-speed search… names, descriptions, keywords (Turso DB)"
      class="min-w-0 flex-1 bg-transparent text-sm text-content placeholder:text-muted focus:outline-none"
    >
    <div class="hidden shrink-0 items-center gap-1 sm:flex">
      <kbd class="rounded-tile border border-line bg-surface-2 px-2 py-1 text-[11px] font-semibold text-muted">
        {{ isMac ? '⌘' : 'CTRL' }}
      </kbd>
      <kbd class="rounded-tile border border-line bg-surface-2 px-2 py-1 text-[11px] font-semibold text-muted">
        K
      </kbd>
    </div>
  </div>
</template>
