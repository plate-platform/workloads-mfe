<template>
  <div v-if="!hasToken" class="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-orange-50 to-amber-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-800 p-4">
    <div class="glass-panel max-w-md w-full p-8 space-y-6">
      <!-- Logo -->
      <div class="text-center">
        <div class="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-orange-500 to-amber-500 rounded-2xl shadow-lg mb-4 animate-pulse-slow">
          <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        </div>
        <h1 class="text-3xl font-bold text-gradient mb-2">Workloads Manager</h1>
        <p class="text-gray-600 dark:text-gray-400">Standalone Mode - Authentication Required</p>
      </div>

      <!-- Error Message -->
      <div v-if="error" class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
        <p class="text-sm text-red-800 dark:text-red-300">{{ error }}</p>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-8">
        <div class="inline-flex items-center gap-3">
          <svg class="animate-spin h-8 w-8 text-orange-600" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span class="text-gray-700 dark:text-gray-300 font-medium">{{ loadingMessage }}</span>
        </div>
      </div>

      <!-- Login Button -->
      <div v-else>
        <button
          @click="handleOAuthLogin"
          class="w-full btn-primary py-4 flex items-center justify-center gap-3 text-lg"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
          </svg>
          <span>Login with Authentik</span>
        </button>
      </div>

      <!-- Help Text -->
      <div class="pt-4 border-t border-gray-200 dark:border-gray-700">
        <p class="text-xs text-gray-500 dark:text-gray-400 text-center">
          When embedded in the Shell, authentication is automatic
        </p>
      </div>
    </div>
  </div>
  
  <slot v-else></slot>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const error = ref('')
const loading = ref(false)
const loadingMessage = ref('')
const hasToken = ref(false)

const emit = defineEmits(['token-set'])

// OAuth2 configuration
const getConfig = () => window.__WORKLOADS_CONFIG__ || {}

// Check for existing token on mount
onMounted(() => {
  // Listen for token from parent window (shell) via postMessage
  window.addEventListener('message', handleTokenMessage)
  
  // Check if running embedded in shell first
  if (checkExistingToken()) {
    // Token found (either from shell or localStorage), skip login
    return
  }
  
  // Only handle OAuth callback in standalone mode
  handleOAuthCallback()
})

function handleTokenMessage(event) {
  // Verify origin for security
  const allowedOrigins = ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002', 'http://localhost:3003', 'http://localhost:3004', 'http://localhost:3005']
  
  if (!allowedOrigins.includes(event.origin)) {
    console.warn('[TokenGate] Rejected message from unknown origin:', event.origin)
    return
  }
  
  if (event.data?.type === 'plate:auth:token' && event.data?.token) {
    console.log('[TokenGate] Received token from parent window via postMessage')
    hasToken.value = true
    window.__PLATE_AUTH_TOKEN__ = event.data.token
    // Update localStorage so API calls get the fresh token
    localStorage.setItem('plate_auth_token', event.data.token)
    emit('token-set', event.data.token)
  }
  
  // Handle theme changes from shell
  if (event.data?.type === 'plate:theme:changed' && event.data?.theme) {
    console.log('[TokenGate] Received theme change from shell:', event.data.theme)
    if (event.data.theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }
}

function checkExistingToken() {
  // Priority 1: Check if running in shell (has global token)
  if (window.__PLATE_AUTH_TOKEN__) {
    console.log('[TokenGate] Running in shell context, using shell authentication')
    console.log('[TokenGate] Token found:', window.__PLATE_AUTH_TOKEN__.substring(0, 20) + '...')
    hasToken.value = true
    emit('token-set', window.__PLATE_AUTH_TOKEN__)
    
    return true
  }
  
  // Priority 2: Check localStorage (for standalone mode)
  const storedToken = localStorage.getItem('plate_auth_token')
  if (storedToken) {
    console.log('[TokenGate] Running in standalone mode, using stored token')
    hasToken.value = true
    window.__PLATE_AUTH_TOKEN__ = storedToken
    emit('token-set', storedToken)
    return true
  }
  
  console.log('[TokenGate] Running in standalone mode, authentication required')
  console.log('[TokenGate] No token in window.__PLATE_AUTH_TOKEN__:', typeof window.__PLATE_AUTH_TOKEN__)
  console.log('[TokenGate] No token in localStorage')
  return false
}

// Generate PKCE code verifier and challenge
function generateCodeVerifier() {
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)
  return btoa(String.fromCharCode(...array))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '')
}

async function generateCodeChallenge(verifier) {
  const encoder = new TextEncoder()
  const data = encoder.encode(verifier)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return btoa(String.fromCharCode(...new Uint8Array(hash)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '')
}

async function handleOAuthLogin() {
  try {
    error.value = ''
    const config = getConfig()
    
    // Generate PKCE parameters
    const codeVerifier = generateCodeVerifier()
    const codeChallenge = await generateCodeChallenge(codeVerifier)
    const state = Math.random().toString(36).substring(7)
    
    // Store PKCE parameters
    sessionStorage.setItem('oauth_code_verifier', codeVerifier)
    sessionStorage.setItem('oauth_state', state)
    
    // Build authorization URL
    const authUrl = new URL(`${config.AUTH_AUTHORITY}authorize/`)
    authUrl.searchParams.set('client_id', config.AUTH_CLIENT_ID)
    authUrl.searchParams.set('redirect_uri', config.AUTH_REDIRECT_URI)
    authUrl.searchParams.set('response_type', 'code')
    authUrl.searchParams.set('scope', config.AUTH_SCOPE)
    authUrl.searchParams.set('state', state)
    authUrl.searchParams.set('code_challenge', codeChallenge)
    authUrl.searchParams.set('code_challenge_method', 'S256')
    
    // Redirect to Authentik
    window.location.href = authUrl.toString()
    
  } catch (err) {
    error.value = 'Failed to initiate login: ' + err.message
    console.error('OAuth login error:', err)
  }
}

async function handleOAuthCallback() {
  // Check if this is an OAuth callback
  const code = route.query.code
  const state = route.query.state
  
  if (!code || !state) return
  
  try {
    loading.value = true
    loadingMessage.value = 'Completing login...'
    
    const config = getConfig()
    
    // Verify state
    const savedState = sessionStorage.getItem('oauth_state')
    if (state !== savedState) {
      throw new Error('Invalid state parameter')
    }
    
    // Get code verifier
    const codeVerifier = sessionStorage.getItem('oauth_code_verifier')
    if (!codeVerifier) {
      throw new Error('Missing code verifier')
    }
    
    // Exchange code for token
    const tokenUrl = `${config.AUTH_AUTHORITY}token/`
    const response = await fetch(tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: config.AUTH_REDIRECT_URI,
        client_id: config.AUTH_CLIENT_ID,
        code_verifier: codeVerifier,
      })
    })
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error_description || errorData.error || 'Token exchange failed')
    }
    
    const tokenData = await response.json()
    
    // Store token
    localStorage.setItem('plate_auth_token', tokenData.access_token)
    if (tokenData.refresh_token) {
      localStorage.setItem('plate_refresh_token', tokenData.refresh_token)
    }
    
    // Clean up OAuth session data
    sessionStorage.removeItem('oauth_code_verifier')
    sessionStorage.removeItem('oauth_state')
    
    // Remove query params and reload
    router.replace({ query: {} })
    
    hasToken.value = true
    emit('token-set', tokenData.access_token)
    
  } catch (err) {
    error.value = 'Login failed: ' + err.message
    console.error('OAuth callback error:', err)
    
    // Clean up
    sessionStorage.removeItem('oauth_code_verifier')
    sessionStorage.removeItem('oauth_state')
    router.replace({ query: {} })
  } finally {
    loading.value = false
    loadingMessage.value = ''
  }
}

async function handleManualToken() {
  // Removed - no longer needed
}

// Expose method to clear token (for logout)
defineExpose({
  clearToken() {
    localStorage.removeItem('plate_auth_token')
    localStorage.removeItem('plate_refresh_token')
    hasToken.value = false
    error.value = ''
  }
})
</script>
