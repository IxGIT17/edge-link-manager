// Applies the persisted color theme before paint. Dark is the default.
export default defineNuxtPlugin(() => {
  const stored = localStorage.getItem('elm-theme')
  const theme = stored === 'light' ? 'light' : 'dark'
  document.documentElement.classList.toggle('light', theme === 'light')
})
