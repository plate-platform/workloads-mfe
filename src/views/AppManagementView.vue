<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import workloadsApi from '../services/workloadsApi'
import { usePermissions } from '../composables/usePermissions'

// Setup permissions
const { canManageDeployments, isAdmin, isEditor } = usePermissions()

const route = useRoute()
const appName = computed(() => route.params.name)

const appStatus = ref(null)
const loading = ref(true)
const error = ref(null)
const actionLoading = ref(false)
const actionError = ref(null)
const actionSuccess = ref(null)

async function fetchAppStatus() {
  try {
    loading.value = true
    error.value = null
    const data = await workloadsApi.getAppStatus(appName.value)
    appStatus.value = data
  } catch (err) {
    error.value = err.message
    console.error('Failed to fetch app status:', err)
  } finally {
    loading.value = false
  }
}

async function performAction(action, environment) {
  try {
    actionLoading.value = true
    actionError.value = null
    actionSuccess.value = null

    let result
    switch (action) {
      case 'start':
        result = await workloadsApi.startApp(appName.value, environment)
        break
      case 'stop':
        result = await workloadsApi.stopApp(appName.value, environment)
        break
      case 'restart':
        result = await workloadsApi.restartApp(appName.value, environment)
        break
      default:
        throw new Error('Unknown action')
    }

    actionSuccess.value = result.message || `${action} successful`
    
    // Refresh app status after action
    setTimeout(fetchAppStatus, 2000)
  } catch (err) {
    actionError.value = err.message
    console.error(`Failed to ${action} app:`, err)
  } finally {
    actionLoading.value = false
  }
}

async function scaleApp(environment, replicas) {
  try {
    actionLoading.value = true
    actionError.value = null
    actionSuccess.value = null

    await workloadsApi.scaleApp(appName.value, environment, replicas)
    actionSuccess.value = `Scaled to ${replicas} replicas`
    
    setTimeout(fetchAppStatus, 2000)
  } catch (err) {
    actionError.value = err.message
    console.error('Failed to scale app:', err)
  } finally {
    actionLoading.value = false
  }
}

function getStatusBadge(status) {
  switch (status?.toLowerCase()) {
    case 'live':
    case 'running':
    case 'healthy': return 'badge-success'
    case 'building':
    case 'deploying': return 'badge-warning'
    case 'failed':
    case 'error': return 'badge-error'
    default: return 'badge-neutral'
  }
}

function getStatusDot(status) {
  switch (status?.toLowerCase()) {
    case 'live':
    case 'running':
    case 'healthy': return 'bg-emerald-500'
    case 'building':
    case 'deploying': return 'bg-amber-500 animate-pulse'
    case 'failed':
    case 'error': return 'bg-red-500'
    default: return 'bg-slate-400'
  }
}

onMounted(() => {
  fetchAppStatus()
})
</script>

<template>
  <div class="page-container">
    <!-- Page Header -->
    <div class="mb-8">
      <button @click="$router.back()" class="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors mb-4 group">
        <svg class="w-4 h-4 transition-transform group-hover:-translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
        Back to Projects
      </button>
      <h1 class="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">{{ appName }}</h1>
      <p class="mt-1 text-slate-500 dark:text-slate-400">Manage application across environments</p>
    </div>

    <!-- Action Messages -->
    <div v-if="actionSuccess" class="alert alert-success mb-6 animate-fade-in">
      <svg class="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <p class="text-emerald-700 dark:text-emerald-300">{{ actionSuccess }}</p>
    </div>

    <div v-if="actionError" class="alert alert-error mb-6 animate-fade-in">
      <svg class="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <p class="text-red-700 dark:text-red-300">{{ actionError }}</p>
    </div>

    <!-- Error State -->
    <div v-if="error" class="alert alert-error mb-6">
      <svg class="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <div class="flex-1">
        <p class="font-medium text-red-800 dark:text-red-200">Error loading app status</p>
        <p class="text-sm text-red-700 dark:text-red-300 mt-0.5">{{ error }}</p>
      </div>
      <button @click="fetchAppStatus" class="btn btn-ghost text-red-600 dark:text-red-400 text-sm">
        Retry
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading && !error" class="flex flex-col items-center justify-center py-16">
      <div class="w-10 h-10 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <p class="mt-4 text-sm text-slate-500 dark:text-slate-400">Loading app status...</p>
    </div>

    <!-- App Status -->
    <div v-if="!loading && appStatus" class="space-y-6 animate-fade-in">
      <!-- Environment Cards -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 stagger-children">
        <div 
          v-for="env in appStatus.environments" 
          :key="env.name"
          class="card"
        >
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-slate-900 dark:text-white">{{ env.name }}</h3>
            <div class="flex items-center gap-2">
              <span :class="['w-2 h-2 rounded-full', getStatusDot(env.status)]"></span>
              <span :class="['badge', getStatusBadge(env.status)]">
                {{ env.status }}
              </span>
            </div>
          </div>

          <div class="space-y-3 mb-5">
            <div class="flex justify-between text-sm">
              <span class="text-slate-500 dark:text-slate-400">Replicas</span>
              <span class="font-medium text-slate-900 dark:text-white">
                {{ env.readyReplicas || 0 }}/{{ env.desiredReplicas || 0 }}
              </span>
            </div>
            <div class="flex justify-between text-sm">
              <span class="text-slate-500 dark:text-slate-400">Version</span>
              <code class="px-2 py-0.5 text-xs bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded">{{ env.version || 'latest' }}</code>
            </div>
            <div v-if="env.uptime" class="flex justify-between text-sm">
              <span class="text-slate-500 dark:text-slate-400">Uptime</span>
              <span class="font-medium text-slate-900 dark:text-white">{{ env.uptime }}</span>
            </div>
          </div>

          <!-- Action Buttons -->
          <div v-if="isEditor" class="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-700/50">
            <div class="grid grid-cols-3 gap-2">
              <button 
                @click="performAction('start', env.name)"
                :disabled="actionLoading || env.status === 'running'"
                class="btn text-sm py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Start
              </button>
              <button 
                @click="performAction('stop', env.name)"
                :disabled="actionLoading || env.status === 'stopped'"
                class="btn text-sm py-2 bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Stop
              </button>
              <button 
                @click="performAction('restart', env.name)"
                :disabled="actionLoading"
                class="btn text-sm py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:hover:bg-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Restart
              </button>
            </div>

            <!-- Scale Controls -->
            <div v-if="canManageDeployments" class="pt-3 mt-3 border-t border-slate-100 dark:border-slate-700/50">
              <label class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Scale replicas</label>
              <div class="flex items-center gap-2">
                <input 
                  type="number" 
                  min="0" 
                  max="10" 
                  :value="env.desiredReplicas || 1"
                  @change="scaleApp(env.name, parseInt($event.target.value))"
                  :disabled="actionLoading"
                  class="input flex-1 text-sm"
                />
                <span class="text-xs text-slate-500 dark:text-slate-400">replicas</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- App Details -->
      <div class="card">
        <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">Application Details</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div class="flex items-center gap-2">
            <span class="text-slate-500 dark:text-slate-400">Name:</span>
            <span class="font-medium text-slate-900 dark:text-white">{{ appStatus.name }}</span>
          </div>
          <div v-if="appStatus.runtime" class="flex items-center gap-2">
            <span class="text-slate-500 dark:text-slate-400">Runtime:</span>
            <code class="px-2 py-0.5 text-xs bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded">{{ appStatus.runtime }}</code>
          </div>
          <div v-if="appStatus.repository" class="flex items-center gap-2">
            <span class="text-slate-500 dark:text-slate-400">Repository:</span>
            <a :href="appStatus.repository" target="_blank" class="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1">
              {{ appStatus.repository }}
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
          <div v-if="appStatus.lastDeploy" class="flex items-center gap-2">
            <span class="text-slate-500 dark:text-slate-400">Last Deploy:</span>
            <span class="font-medium text-slate-900 dark:text-white">{{ appStatus.lastDeploy }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- No Data State -->
    <div v-if="!loading && !appStatus && !error" class="text-center py-16">
      <div class="flex justify-center mb-4">
        <div class="icon-container icon-container-gray p-4">
          <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        </div>
      </div>
      <h3 class="text-lg font-semibold text-slate-900 dark:text-white">App Not Found</h3>
      <p class="text-slate-500 dark:text-slate-400 mt-1 text-sm">No data available for this application</p>
    </div>
  </div>
</template>
