/**
 * Apply secure HTTP + CSP headers to every response.
 * Mirrored in vercel.json for static assets, but this covers SSR + API too.
 */
export default defineEventHandler((event) => {
  const headers: Record<string, string> = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
    'Content-Security-Policy': [
      "default-src 'self'",
      // Nuxt injects inline hydration scripts/styles; allow inline + self.
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      // Favicons are loaded from Google's favicon service.
      "img-src 'self' data: https://www.google.com https://*.gstatic.com",
      "font-src 'self' data:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  }

  for (const [key, value] of Object.entries(headers)) {
    setResponseHeader(event, key, value)
  }
})
