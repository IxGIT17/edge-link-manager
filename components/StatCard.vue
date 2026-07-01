<script setup lang="ts">
defineProps<{
  label: string
  value: string
  unit?: string
  sub?: string
  valueClass?: string
}>()
</script>

<template>
  <div class="rounded-card border border-line bg-surface p-4 shadow-card">
    <div class="flex items-start justify-between">
      <p class="text-[11px] font-semibold uppercase tracking-wider text-muted">{{ label }}</p>
      <slot name="badge" />
    </div>
    <div class="mt-2 flex items-end gap-1.5">
      <span class="text-2xl font-extrabold leading-none" :class="valueClass || 'text-content'">
        {{ value }}
      </span>
      <span v-if="unit" class="pb-0.5 text-xs font-semibold text-muted">{{ unit }}</span>
      <slot name="value-extra" />
    </div>
    <div class="mt-2">
      <slot name="chart" />
    </div>
    <p v-if="sub" class="mt-1 text-xs text-muted">{{ sub }}</p>
  </div>
</template>
