import { ref, computed } from 'vue'

const isDark = ref(false)

export function useDarkMode() {
  const config = window.__PLATE_CONFIG__ || {}
  const isFeatureEnabled = computed(() => config.ENABLE_DARK_MODE !== false)

  function init() {
    if (!isFeatureEnabled.value) return

    const stored = localStorage.getItem('plate_theme')
    // Default to dark theme if no preference is stored
    if (stored === 'light') {
      isDark.value = false
      document.documentElement.classList.remove('dark')
    } else if (stored === 'system') {
      isDark.value = window.matchMedia('(prefers-color-scheme: dark)').matches
      if (isDark.value) {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    } else {
      // Default to dark (including when stored === 'dark' or no preference)
      isDark.value = true
      document.documentElement.classList.add('dark')
    }
  }

  function toggle() {
    isDark.value = !isDark.value
    if (isDark.value) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('plate_theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('plate_theme', 'light')
    }
  }

  return {
    isDark,
    isFeatureEnabled,
    init,
    toggle
  }
}
