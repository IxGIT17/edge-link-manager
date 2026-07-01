<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    values: number[]
    color?: string
    width?: number
    height?: number
    /** 'line' matches the latency trend; 'bars' matches the search-speed chart. */
    variant?: 'line' | 'bars'
  }>(),
  { color: 'currentColor', width: 68, height: 22, variant: 'line' },
)

const points = computed(() => {
  const vals = props.values.length ? props.values : [0, 0]
  const max = Math.max(...vals, 1)
  const min = Math.min(...vals, 0)
  const range = max - min || 1
  const step = props.width / Math.max(vals.length - 1, 1)
  return vals.map((v, i) => {
    const x = i * step
    const y = props.height - ((v - min) / range) * (props.height - 2) - 1
    return { x, y }
  })
})

const linePath = computed(() =>
  points.value.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),
)

const bars = computed(() => {
  const n = props.values.length || 1
  const gap = 1.5
  const w = Math.max((props.width - gap * (n - 1)) / n, 1)
  return points.value.map((p, i) => ({
    x: i * (w + gap),
    y: p.y,
    w,
    h: Math.max(props.height - p.y - 1, 1),
  }))
})
</script>

<template>
  <svg
    :width="width"
    :height="height"
    :viewBox="`0 0 ${width} ${height}`"
    fill="none"
    aria-hidden="true"
    class="overflow-visible"
  >
    <template v-if="variant === 'line'">
      <path :d="linePath" :stroke="color" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" />
    </template>
    <template v-else>
      <rect
        v-for="(b, i) in bars"
        :key="i"
        :x="b.x"
        :y="b.y"
        :width="b.w"
        :height="b.h"
        :fill="color"
        rx="0.5"
      />
    </template>
  </svg>
</template>
