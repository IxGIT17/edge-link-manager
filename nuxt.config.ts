// https://nuxt.com/docs/api/configuration/nuxt-config
import { readFileSync } from 'node:fs'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8'))

export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: false },

  modules: ['@nuxtjs/tailwindcss', '@pinia/nuxt', '@vueuse/nuxt', '@nuxt/eslint'],

  css: ['~/assets/css/main.css'],

  // Expose non-secret build-time values to the client.
  runtimeConfig: {
    // Server-only (never sent to client)
    tursoDatabaseUrl: process.env.TURSO_DATABASE_URL || '',
    tursoAuthToken: process.env.TURSO_AUTH_TOKEN || '',
    // Shared passcode that gates all write operations.
    appPassword: process.env.APP_PASSWORD || '',
    public: {
      appVersion: pkg.version,
      // Region is best-effort: Vercel exposes VERCEL_REGION at runtime.
      region: process.env.EDGE_REGION || process.env.VERCEL_REGION || '',
      // Public repository link shown on the dashboard.
      repoUrl: 'https://github.com/IxGIT17/edge-link-manager',
    },
  },

  // Edge runtime target for Vercel.
  nitro: {
    preset: 'vercel-edge',
    // Keep responses lean.
    minify: true,
  },

  // Performance: prefetch + smart caching for the single app route.
  routeRules: {
    '/': { prerender: false },
    '/api/**': { cors: false },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Edge Link Manager',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: 'Ultra-fast Edge Link Manager — Nuxt 3, Turso libSQL, SQLite FTS5.',
        },
        { name: 'theme-color', content: '#0b1220' },
      ],
    },
  },

  typescript: {
    strict: true,
    typeCheck: false, // handled via `npm run typecheck` (nuxi typecheck)
  },
})
