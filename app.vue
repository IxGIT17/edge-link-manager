<script setup lang="ts">
// Root app shell. The default layout renders the page.
useHead({
  bodyAttrs: { class: 'min-h-screen' },
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
