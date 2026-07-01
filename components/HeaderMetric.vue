<script setup lang="ts">
defineProps<{
  label: string
  value: string
  sub?: string
  /** Tailwind text color class for the value, e.g. 'text-ok'. */
  valueClass?: string
}>()
</script>

<template>
  <div class="flex flex-col justify-center px-5 first:pl-0">
    <p class="text-[10px] font-semibold uppercase tracking-wider text-muted">{{ label }}</p>
    <div class="mt-1 flex items-center gap-2">
      <span class="text-lg font-bold leading-none" :class="valueClass || 'text-content'">
        {{ value }}
      </span>
      <slot name="chart" />
    </div>
    <p v-if="sub" class="mt-1 flex items-center gap-1 text-[11px] text-muted">
      <slot name="sub-icon" />
      {{ sub }}
    </p>
  </div>
</template>
