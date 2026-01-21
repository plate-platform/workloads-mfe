<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import workloadsApi from '../services/workloadsApi'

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

function getStatusColor(status) {
  switch (status?.toLowerCase()) {
    case 'live':
    case 'running':
    case 'healthy': return 'text-green-600 dark:text-green-400'
    case 'building':
    case 'deploying': return 'text-yellow-600 dark:text-yellow-400'
    case 'failed':
    case 'error': return 'text-red-600 dark:text-red-400'
    default: return 'text-gray-600 dark:text-gray-400'
  }
}

onMounted(() => {
  fetchAppStatus()
})
</script>

<template>
  <div class="p-6">
    <div class="mb-6">
      <button @click="$router.back()" class="text-blue-600 dark:text-blue-400 hover:underline mb-4">
        ← Back to Projects
      </button>
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white">{{ appName }}</h1>
      <p class="mt-2 text-gray-600 dark:text-gray-400">Manage application across environments</p>
    </div>

    <!-- Action Messages -->
    <div v-if="actionSuccess" class="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
      <div class="flex items-start">
        <span class="text-green-600 dark:text-green-400 text-xl mr-3">✓</span>
        <p class="text-green-700 dark:text-green-300">{{ actionSuccess }}</p>
      </div>
    </div>

    <div v-if="actionError" class="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
      <div class="flex items-start">
        <span class="text-red-600 dark:text-red-400 text-xl mr-3">⚠</span>
        <p class="text-red-700 dark:text-red-300">{{ actionError }}</p>
      </div>
    </div>

    <!-- Error State -->
    <div v-if="error" class="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
      <div class="flex items-start">
        <span class="text-red-600 dark:text-red-400 text-xl mr-3">⚠</span>
        <div>
          <h3 class="font-semibold text-red-900 dark:text-red-200">Error Loading App Status</h3>
          <p class="text-red-700 dark:text-red-300 text-sm mt-1">{{ error }}</p>
          <button @click="fetchAppStatus" class="mt-2 text-sm text-red-600 dark:text-red-400 underline hover:no-underline">
            Retry
          </button>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading && !error" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      <p class="mt-4 text-gray-600 dark:text-gray-400">Loading app status...</p>
    </div>

    <!-- App Status -->
    <div v-if="!loading && appStatus" class="space-y-6">
      <!-- Environment Cards -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div 
          v-for="env in appStatus.environments" 
          :key="env.name"
          class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700"
        >
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white">{{ env.name }}</h3>
            <span :class="['font-medium', getStatusColor(env.status)]">
              {{ env.status }}
            </span>
          </div>

          <div class="space-y-3 mb-4">
            <div class="flex justify-between text-sm">
              <span class="text-gray-600 dark:text-gray-400">Replicas:</span>
              <span class="font-medium text-gray-900 dark:text-white">
                {{ env.readyReplicas || 0 }}/{{ env.desiredReplicas || 0 }}
              </span>
            </div>
            <div class="flex justify-between text-sm">
              <span class="text-gray-600 dark:text-gray-400">Version:</span>
              <span class="font-medium text-gray-900 dark:text-white">{{ env.version || 'latest' }}</span>
            </div>
            <div v-if="env.uptime" class="flex justify-between text-sm">
              <span class="text-gray-600 dark:text-gray-400">Uptime:</span>
              <span class="font-medium text-gray-900 dark:text-white">{{ env.uptime }}</span>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="space-y-2">
            <button 
              @click="performAction('start', env.name)"
              :disabled="actionLoading || env.status === 'running'"
              class="w-full px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-lg transition text-sm"
            >
              Start
            </button>
            <button 
              @click="performAction('stop', env.name)"
              :disabled="actionLoading || env.status === 'stopped'"
              class="w-full px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white rounded-lg transition text-sm"
            >
              Stop
            </button>
            <button 
              @click="performAction('restart', env.name)"
              :disabled="actionLoading"
              class="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition text-sm"
            >
              Restart
            </button>

            <!-- Scale Controls -->
            <div class="pt-2 border-t border-gray-200 dark:border-gray-700">
              <label class="block text-xs text-gray-600 dark:text-gray-400 mb-1">Scale to:</label>
              <div class="flex gap-2">
                <input 
                  type="number" 
                  min="0" 
                  max="10" 
                  :value="env.desiredReplicas || 1"
                  @change="scaleApp(env.name, parseInt($event.target.value))"
                  :disabled="actionLoading"
                  class="flex-1 px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
                <span class="text-sm text-gray-600 dark:text-gray-400">replicas</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- App Details -->
      <div class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Application Details</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span class="text-gray-600 dark:text-gray-400">Name:</span>
            <span class="ml-2 font-medium text-gray-900 dark:text-white">{{ appStatus.name }}</span>
          </div>
          <div v-if="appStatus.runtime">
            <span class="text-gray-600 dark:text-gray-400">Runtime:</span>
            <span class="ml-2 font-medium text-gray-900 dark:text-white">{{ appStatus.runtime }}</span>
          </div>
          <div v-if="appStatus.repository">
            <span class="text-gray-600 dark:text-gray-400">Repository:</span>
            <a :href="appStatus.repository" target="_blank" class="ml-2 text-blue-600 dark:text-blue-400 hover:underline">
              {{ appStatus.repository }}
            </a>
          </div>
          <div v-if="appStatus.lastDeploy">
            <span class="text-gray-600 dark:text-gray-400">Last Deploy:</span>
            <span class="ml-2 font-medium text-gray-900 dark:text-white">{{ appStatus.lastDeploy }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- No Data State -->
    <div v-if="!loading && !appStatus && !error" class="text-center py-12">
      <div class="text-6xl mb-4">📦</div>
      <h3 class="text-xl font-semibold text-gray-900 dark:text-white">App Not Found</h3>
      <p class="text-gray-600 dark:text-gray-400 mt-2">No data available for this application</p>
    </div>
  </div>
</template>
