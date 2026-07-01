<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useLinks } from '~/composables/useLinks'
import { useSearch } from '~/composables/useSearch'
import { useLatency } from '~/composables/useLatency'
import type { LinkRecord, CreateLinkInput, UpdateLinkInput } from '~/types/link'

const { store, online } = useLinks()
const {
  queryText: searchQuery,
  results: searchResults,
  tookMs: searchTookMs,
  active: searchIsActive,
} = useSearch()
const { status, latencyHistory, searchHistory } = useLatency()
const { authenticated, refresh: refreshAuth, logout } = useAuth()

// Modal state
const modalOpen = ref(false)
const editing = ref<LinkRecord | null>(null)

// Login modal + the action to resume once authenticated.
const loginOpen = ref(false)
let pendingAction: (() => void) | null = null

// Toast / error banner
const banner = ref('')

onMounted(() => {
  store.fetch()
  refreshAuth()
})

/**
 * Run `action` if authenticated for writes; otherwise open the login modal and
 * resume the action after a successful unlock.
 */
function requireAuth(action: () => void) {
  if (authenticated.value) {
    action()
  } else {
    pendingAction = action
    loginOpen.value = true
  }
}

function onLoginSuccess() {
  loginOpen.value = false
  const action = pendingAction
  pendingAction = null
  action?.()
}

/** If a write failed because the session expired, re-prompt for the passcode. */
function handleWriteError(fallbackMsg: string, retry: () => void) {
  if (store.error?.toLowerCase().includes('authentication')) {
    authenticated.value = false
    pendingAction = retry
    loginOpen.value = true
    return
  }
  flash(store.error || fallbackMsg)
}

async function onLogout() {
  await logout()
  flash('Locked. Enter the passcode to make changes.')
}

// When searching, both panels show ranked results; otherwise the two dashboard panels.
const searchActive = computed(() => searchIsActive.value)
const recentLinks = computed(() => (searchActive.value ? searchResults.value : store.recent))
const pinnedLinks = computed(() =>
  searchActive.value ? searchResults.value.filter((l) => l.pinned) : store.pinned,
)

function openAdd() {
  requireAuth(() => {
    editing.value = null
    modalOpen.value = true
  })
}
function openEdit(link: LinkRecord) {
  requireAuth(() => {
    editing.value = link
    modalOpen.value = true
  })
}
function onOpenLink(link: LinkRecord) {
  // Recording an access is public (fires whenever anyone opens a link).
  store.recordAccess(link.id)
}
function onTogglePin(link: LinkRecord) {
  requireAuth(async () => {
    try {
      await store.togglePin(link.id)
    } catch {
      handleWriteError('Failed to update pin', () => onTogglePin(link))
    }
  })
}
function onRemove(link: LinkRecord) {
  requireAuth(async () => {
    if (!confirm(`Delete "${link.title}"?`)) return
    try {
      await store.remove(link.id)
    } catch {
      handleWriteError('Failed to delete link', () => onRemove(link))
    }
  })
}
async function onCreate(input: CreateLinkInput) {
  try {
    await store.create(input)
    modalOpen.value = false
  } catch {
    handleWriteError('Failed to add link', () => onCreate(input))
  }
}
async function onUpdate(id: string, input: UpdateLinkInput) {
  try {
    await store.update(id, input)
    modalOpen.value = false
  } catch {
    handleWriteError('Failed to update link', () => onUpdate(id, input))
  }
}

let bannerTimer: ReturnType<typeof setTimeout> | null = null
function flash(msg: string) {
  banner.value = msg
  if (bannerTimer) clearTimeout(bannerTimer)
  bannerTimer = setTimeout(() => (banner.value = ''), 4000)
}
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader
      :status="status"
      :latency-history="latencyHistory"
      :online="online"
      :authenticated="authenticated"
      @login="loginOpen = true"
      @logout="onLogout"
    />

    <!-- Offline / error banners -->
    <div
      v-if="!online"
      class="bg-warn/15 px-4 py-2 text-center text-xs font-semibold text-warn"
      role="status"
    >
      You are offline — showing cached data.
    </div>
    <div
      v-if="banner"
      class="bg-danger/15 px-4 py-2 text-center text-xs font-semibold text-danger"
      role="alert"
    >
      {{ banner }}
    </div>

    <main class="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
      <!-- Search -->
      <div class="mb-6 flex items-center gap-3">
        <div class="flex-1">
          <SearchBar v-model="searchQuery" />
        </div>
        <button
          type="button"
          class="flex shrink-0 items-center gap-2 rounded-card bg-brand px-4 py-3 text-sm font-semibold text-white shadow-card hoverable hover:opacity-90"
          @click="openAdd"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14" /></svg>
          <span class="hidden sm:inline">Add Link</span>
        </button>
      </div>

      <p v-if="searchActive" class="mb-3 text-xs text-muted">
        {{ searchResults.length }} result(s) in {{ searchTookMs }}ms
      </p>

      <!-- Panels -->
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ResourcePanel
          title="Recently Accessed"
          icon="clock"
          :links="recentLinks"
          :loading="store.loading && !searchActive"
          :empty-text="searchActive ? 'No matching links.' : 'No links yet. Add one to get started.'"
          @open="onOpenLink"
          @toggle-pin="onTogglePin"
          @edit="openEdit"
          @remove="onRemove"
        />
        <ResourcePanel
          title="Pinned Resources"
          icon="pin"
          :links="pinnedLinks"
          show-star
          :loading="store.loading && !searchActive"
          :empty-text="searchActive ? 'No matching pinned links.' : 'No pinned resources yet.'"
          @open="onOpenLink"
          @toggle-pin="onTogglePin"
          @edit="openEdit"
          @remove="onRemove"
        />
      </div>

      <!-- Stats -->
      <div class="mt-8">
        <StatsBar :status="status" :search-history="searchHistory" />
      </div>
    </main>

    <AppFooter />

    <LinkFormModal
      :open="modalOpen"
      :editing="editing"
      @close="modalOpen = false"
      @create="onCreate"
      @update="onUpdate"
    />

    <LoginModal :open="loginOpen" @close="loginOpen = false" @success="onLoginSuccess" />
  </div>
</template>
