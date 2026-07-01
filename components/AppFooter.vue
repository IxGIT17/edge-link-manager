<script setup lang="ts">
const config = useRuntimeConfig()
const version = config.public.appVersion
const repoUrl = config.public.repoUrl
const year = new Date().getFullYear()
</script>

<template>
  <footer class="border-t border-line bg-surface">
    <div
      class="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6"
    >
      <p class="flex items-center gap-2">
        <span>© {{ year }} Edge Link Manager</span>
        <span class="text-brand">•</span>
        <span>Built with Nuxt 3 + Turso + Edge Functions</span>
      </p>
      <div class="flex items-center gap-4">
        <a
          :href="repoUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="flex items-center gap-1.5 hoverable hover:text-content"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.04 1.78 2.73 1.27 3.4.97.1-.76.4-1.27.74-1.56-2.56-.29-5.26-1.28-5.26-5.7 0-1.26.45-2.29 1.2-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.2 1.18a11 11 0 0 1 5.82 0c2.22-1.5 3.19-1.18 3.19-1.18.63 1.59.23 2.76.11 3.05.75.81 1.2 1.84 1.2 3.1 0 4.43-2.7 5.4-5.28 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z" /></svg>
          GITHUB
        </a>
        <span class="flex items-center gap-1.5">
          <svg class="text-brand" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" /></svg>
          DATABASE: <span class="font-semibold text-brand">TURSO LIBSQL</span>
        </span>
        <span>VERSION: <span class="font-semibold text-content">{{ version }}</span></span>
      </div>
    </div>
  </footer>
</template>
