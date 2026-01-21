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
  { name: 'Dashboard', path: '/dashboard', icon: '📊' },
  { name: 'Projects', path: '/projects', icon: '📦' },
  { name: 'Deployments', path: '/deployments', icon: '🚀' },
  { name: 'Environments', path: '/environments', icon: '🌍' },
]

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
    <div class="min-h-screen">
      <!-- Navigation Bar -->
      <nav class="glass-panel border-b-2 sticky top-0 z-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between h-16">
            <div class="flex">
              <div class="flex-shrink-0 flex items-center gap-3">
                <div class="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-500 rounded-xl flex items-center justify-center shadow-lg animate-pulse-slow">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <span class="text-xl font-bold text-gradient">Workloads</span>
              </div>
              <div class="hidden sm:ml-8 sm:flex sm:space-x-2">
                <RouterLink
                  v-for="item in navigation"
                  :key="item.path"
                  :to="item.path"
                  :class="[
                    'inline-flex items-center px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200',
                    route.path === item.path || route.path.startsWith(item.path)
                      ? 'bg-gradient-to-r from-orange-500/20 to-amber-500/20 text-orange-700 dark:text-orange-300 shadow-lg'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-800/50'
                  ]"
                >
                  <span class="mr-2">{{ item.icon }}</span>
                  {{ item.name }}
                </RouterLink>
              </div>
            </div>
            
            <!-- Logout Button (standalone mode only) -->
            <div v-if="isStandalone" class="flex items-center">
              <button
                @click="handleLogout"
                class="px-4 py-2 rounded-xl text-sm font-medium bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 transition-all duration-200 flex items-center gap-2"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Clear Token
              </button>
            </div>
          </div>
        </div>
      </nav>

      <!-- Main Content -->
      <main>
        <RouterView />
      </main>
    </div>
  </TokenGate>
</template>

<style scoped>
/* Component-specific styles */
</style>
