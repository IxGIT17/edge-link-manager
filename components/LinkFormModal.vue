<script setup lang="ts">
import { ref, watch, computed, nextTick } from 'vue'
import { onKeyStroke } from '@vueuse/core'
import { CATEGORIES } from '~/constants'
import type { LinkRecord, CreateLinkInput, UpdateLinkInput } from '~/types/link'

const props = defineProps<{
  open: boolean
  /** When set, the modal edits this link; otherwise it creates a new one. */
  editing?: LinkRecord | null
}>()

const emit = defineEmits<{
  close: []
  create: [input: CreateLinkInput]
  update: [id: string, input: UpdateLinkInput]
}>()

const form = ref({ title: '', url: '', description: '', category: 'General', pinned: false })
const submitting = ref(false)
const errorMsg = ref('')
const titleInput = ref<HTMLInputElement | null>(null)

const isEdit = computed(() => !!props.editing)

watch(
  () => props.open,
  (open) => {
    if (open) {
      errorMsg.value = ''
      if (props.editing) {
        form.value = {
          title: props.editing.title,
          url: props.editing.url,
          description: props.editing.description,
          category: props.editing.category,
          pinned: props.editing.pinned,
        }
      } else {
        form.value = { title: '', url: '', description: '', category: 'General', pinned: false }
      }
      nextTick(() => titleInput.value?.focus())
    }
  },
)

onKeyStroke('Escape', () => {
  if (props.open) emit('close')
})

async function submit() {
  errorMsg.value = ''
  if (!form.value.title.trim() || !form.value.url.trim()) {
    errorMsg.value = 'Title and URL are required.'
    return
  }
  submitting.value = true
  try {
    if (props.editing) {
      emit('update', props.editing.id, { ...form.value })
    } else {
      emit('create', { ...form.value })
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 pt-24"
        role="dialog"
        aria-modal="true"
        :aria-label="isEdit ? 'Edit link' : 'Add link'"
        @click.self="emit('close')"
      >
        <div class="w-full max-w-lg rounded-card border border-line bg-surface shadow-card">
          <div class="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 class="text-sm font-bold uppercase tracking-wide text-content">
              {{ isEdit ? 'Edit Resource' : 'Add Resource' }}
            </h2>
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
            <div>
              <label class="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted" for="lf-title">Title</label>
              <input
                id="lf-title"
                ref="titleInput"
                v-model="form.title"
                type="text"
                required
                maxlength="200"
                class="w-full rounded-tile border border-line bg-surface-2 px-3 py-2 text-sm text-content focus:border-brand focus:outline-none"
              >
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted" for="lf-url">URL</label>
              <input
                id="lf-url"
                v-model="form.url"
                type="text"
                required
                placeholder="https://example.com"
                class="w-full rounded-tile border border-line bg-surface-2 px-3 py-2 text-sm text-content focus:border-brand focus:outline-none"
              >
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted" for="lf-desc">Description</label>
              <textarea
                id="lf-desc"
                v-model="form.description"
                rows="2"
                maxlength="1000"
                class="w-full resize-none rounded-tile border border-line bg-surface-2 px-3 py-2 text-sm text-content focus:border-brand focus:outline-none"
              />
            </div>
            <div class="flex items-center gap-4">
              <div class="flex-1">
                <label class="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted" for="lf-cat">Category</label>
                <select
                  id="lf-cat"
                  v-model="form.category"
                  class="w-full rounded-tile border border-line bg-surface-2 px-3 py-2 text-sm text-content focus:border-brand focus:outline-none"
                >
                  <option v-for="c in CATEGORIES" :key="c" :value="c">{{ c }}</option>
                </select>
              </div>
              <label class="flex cursor-pointer items-center gap-2 pt-5 text-sm text-content">
                <input v-model="form.pinned" type="checkbox" class="h-4 w-4 accent-[rgb(var(--brand))]" >
                Pinned
              </label>
            </div>

            <p v-if="errorMsg" class="text-xs text-danger">{{ errorMsg }}</p>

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
                {{ isEdit ? 'Save Changes' : 'Add Link' }}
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
