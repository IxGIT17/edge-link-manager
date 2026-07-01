<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{ error: NuxtError }>()

const handleClear = () => clearError({ redirect: '/' })
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-base px-4 text-content">
    <div class="w-full max-w-md border border-line bg-surface p-8 rounded-card shadow-card">
      <p class="font-mono text-sm text-danger">ERROR {{ error.statusCode }}</p>
      <h1 class="mt-2 text-xl font-bold">Something went wrong</h1>
      <p class="mt-2 text-sm text-muted">{{ error.message || 'Unexpected error.' }}</p>
      <button
        class="mt-6 w-full border border-brand bg-brand/10 px-4 py-2 text-sm font-semibold text-brand rounded-tile hoverable hover:bg-brand/20"
        @click="handleClear"
      >
        Return to dashboard
      </button>
    </div>
  </div>
</template>
