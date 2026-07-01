<script setup lang="ts">
import { ref, onMounted } from 'vue'

const isLight = ref(false)

onMounted(() => {
  isLight.value = document.documentElement.classList.contains('light')
})

function toggle() {
  isLight.value = !isLight.value
  document.documentElement.classList.toggle('light', isLight.value)
  localStorage.setItem('elm-theme', isLight.value ? 'light' : 'dark')
}
</script>

<template>
  <button
    type="button"
    class="flex h-9 w-9 items-center justify-center rounded-tile border border-line bg-surface text-muted hoverable hover:text-content"
    :aria-label="isLight ? 'Switch to dark theme' : 'Switch to light theme'"
    @click="toggle"
  >
    <!-- Sun (shown in dark mode → click for light) -->
    <svg v-if="!isLight" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
    <!-- Moon (shown in light mode → click for dark) -->
    <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  </button>
</template>
