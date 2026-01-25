<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import TokenGate from './components/TokenGate.vue'

const route = useRoute()
const tokenGate = ref(null)
const isEmbeddedInShell = ref(false)

// Check if running embedded in shell
onMounted(() => {
  // Check for parent window (if in iframe) or existing token
  const isInIframe = window.self !== window.top
  const hasToken = !!window.__PLATE_AUTH_TOKEN__
  
  isEmbeddedInShell.value = isInIframe || hasToken
  
  console.log('[App] Checking if embedded:', { isInIframe, hasToken, isEmbeddedInShell: isEmbeddedInShell.value })
  
  // Listen for postMessage from parent shell
  window.addEventListener('message', (event) => {
    if (event.data?.type === 'plate:auth:token' && event.data?.token) {
      console.log('[App] Received token from parent, marking as embedded')
      isEmbeddedInShell.value = true
    }
  })
  
  // Listen for shell token updates
  window.addEventListener('plate:auth:token-changed', () => {
    isEmbeddedInShell.value = !!window.__PLATE_AUTH_TOKEN__
  })
})

const isStandalone = computed(() => !isEmbeddedInShell.value)

const navigation = [
  { name: 'Dashboard', path: '/dashboard' },
  { name: 'Projects', path: '/projects' },
  { name: 'Deployments', path: '/deployments' },
  { name: 'Environments', path: '/environments' },
]

const navIcons = {
  'Dashboard': '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-3zM14 13a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1v-7z" />',
  'Projects': '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />',
  'Deployments': '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />',
  'Environments': '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />'
}

function handleTokenSet(token) {
  console.log('[App] Token set successfully, checking if embedded')
  // When token is set via TokenGate (from parent), mark as embedded
  const isInIframe = window.self !== window.top
  if (isInIframe) {
    isEmbeddedInShell.value = true
  }
}

function handleLogout() {
  if (confirm('Clear authentication token? You will need to enter it again.')) {
    tokenGate.value?.clearToken()
  }
}
</script>

<template>
  <TokenGate ref="tokenGate" @token-set="handleTokenSet">
    <div class="min-h-screen bg-slate-50 dark:bg-slate-950">
      <!-- Navigation Bar -->
      <nav class="bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200/60 dark:border-slate-800/60 sticky top-0 z-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between h-14">
            <div class="flex items-center">
              <!-- Logo -->
              <div class="flex items-center gap-3 mr-8">
                <div class="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-sm">
                  <svg class="w-4.5 h-4.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <span class="text-base font-semibold text-slate-900 dark:text-white tracking-tight">Workloads</span>
              </div>
              
              <!-- Navigation Links -->
              <div class="hidden sm:flex sm:items-center sm:gap-1">
                <RouterLink
                  v-for="item in navigation"
                  :key="item.path"
                  :to="item.path"
                  :class="[
                    'nav-link',
                    route.path === item.path || route.path.startsWith(item.path)
                      ? 'nav-link-active'
                      : 'nav-link-inactive'
                  ]"
                >
                  <svg class="w-4 h-4 mr-2 opacity-75" fill="none" stroke="currentColor" viewBox="0 0 24 24" v-html="navIcons[item.name]"></svg>
                  {{ item.name }}
                </RouterLink>
              </div>
            </div>
            
            <!-- Right side actions -->
            <div v-if="isStandalone" class="flex items-center">
              <button
                @click="handleLogout"
                class="btn btn-ghost text-sm"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Sign out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <!-- Main Content with page transition -->
      <main class="animate-fade-in">
        <RouterView v-slot="{ Component }">
          <transition name="page" mode="out-in">
            <component :is="Component" />
          </transition>
        </RouterView>
      </main>
    </div>

  </TokenGate>
</template>

<style scoped>
/* Component-specific styles */
</style>
