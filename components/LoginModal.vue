<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { onKeyStroke } from '@vueuse/core'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: []; success: [] }>()

const password = ref('')
const error = ref('')
const submitting = ref(false)
const input = ref<HTMLInputElement | null>(null)

const { login } = useAuth()

watch(
  () => props.open,
  (open) => {
    if (open) {
      password.value = ''
      error.value = ''
      nextTick(() => input.value?.focus())
    }
  },
)

onKeyStroke('Escape', () => {
  if (props.open) emit('close')
})

async function submit() {
  if (!password.value) {
    error.value = 'Enter the passcode.'
    return
  }
  submitting.value = true
  error.value = ''
  const okAuth = await login(password.value)
  submitting.value = false
  if (okAuth) {
    emit('success')
  } else {
    error.value = 'Incorrect passcode.'
    password.value = ''
    nextTick(() => input.value?.focus())
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 pt-32"
        role="dialog"
        aria-modal="true"
        aria-label="Authenticate"
        @click.self="emit('close')"
      >
        <div class="w-full max-w-sm rounded-card border border-line bg-surface shadow-card">
          <div class="flex items-center justify-between border-b border-line px-5 py-4">
            <div class="flex items-center gap-2">
              <span class="text-brand">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
              </span>
              <h2 class="text-sm font-bold uppercase tracking-wide text-content">Authenticate</h2>
            </div>
            <button
              type="button"
              class="flex h-8 w-8 items-center justify-center rounded-tile text-muted hoverable hover:bg-surface-2 hover:text-content"
              aria-label="Close"
              @click="emit('close')"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
          </div>

          <form class="space-y-4 px-5 py-5" @submit.prevent="submit">
            <p class="text-xs text-muted">
              Enter the admin passcode to add, edit, pin or delete links.
            </p>
            <div>
              <label class="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted" for="auth-pw">
                Passcode
              </label>
              <input
                id="auth-pw"
                ref="input"
                v-model="password"
                type="password"
                autocomplete="current-password"
                class="w-full rounded-tile border border-line bg-surface-2 px-3 py-2 text-sm text-content focus:border-brand focus:outline-none"
              >
            </div>

            <p v-if="error" class="text-xs text-danger">{{ error }}</p>

            <div class="flex justify-end gap-2 pt-1">
              <button
                type="button"
                class="rounded-tile border border-line px-4 py-2 text-sm font-semibold text-muted hoverable hover:bg-surface-2"
                @click="emit('close')"
              >
                Cancel
              </button>
              <button
                type="submit"
                :disabled="submitting"
                class="rounded-tile bg-brand px-4 py-2 text-sm font-semibold text-white hoverable hover:opacity-90 disabled:opacity-50"
              >
                {{ submitting ? 'Checking…' : 'Unlock' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 120ms ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
