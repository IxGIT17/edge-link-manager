import { ref } from 'vue'
import type { ApiSuccess } from '~/types/api'

const authenticated = ref(false)
const checked = ref(false)

/**
 * Write-auth state shared across the app. A single shared passcode unlocks all
 * write actions; the server enforces it via a signed cookie, this just tracks
 * the UI state and drives the login modal.
 */
export function useAuth() {
  async function refresh() {
    try {
      const res = await $fetch<ApiSuccess<{ authenticated: boolean }>>('/api/auth/status')
      authenticated.value = res.data.authenticated
    } catch {
      authenticated.value = false
    } finally {
      checked.value = true
    }
  }

  async function login(password: string): Promise<boolean> {
    try {
      await $fetch('/api/auth/login', { method: 'POST', body: { password } })
      authenticated.value = true
      return true
    } catch {
      authenticated.value = false
      return false
    }
  }

  async function logout() {
    try {
      await $fetch('/api/auth/logout', { method: 'POST' })
    } finally {
      authenticated.value = false
    }
  }

  return { authenticated, checked, refresh, login, logout }
}
