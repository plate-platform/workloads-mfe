<script setup>
import { ref, onMounted, computed } from 'vue'
import workloadsApi from '../services/workloadsApi'

const deployments = ref([])
const loading = ref(true)
const error = ref(null)
const selectedEnvironment = ref('')

const filteredDeployments = computed(() => {
  if (!selectedEnvironment.value) return deployments.value
  return deployments.value.filter(d => d.environment === selectedEnvironment.value)
})

const environments = computed(() => {
  const envSet = new Set()
  deployments.value.forEach(deployment => {
    if (deployment.environment) envSet.add(deployment.environment)
  })
  return Array.from(envSet).sort()
})

async function fetchDeployments() {
  try {
    loading.value = true
    error.value = null
    const data = await workloadsApi.listDeployments()
    deployments.value = data
  } catch (err) {
    error.value = err.message
    console.error('Failed to fetch deployments:', err)
  } finally {
    loading.value = false
  }
}

function getStatusColor(status) {
  switch (status?.toLowerCase()) {
    case 'live': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
    case 'building': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
    case 'failed': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
    default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
  }
}

function getEnvColor(env) {
  switch (env?.toLowerCase()) {
    case 'production': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
    case 'staging': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
    case 'dev': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
    default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
  }
}

onMounted(() => {
  fetchDeployments()
})
</script>

<template>
  <div class="p-6">
    <div class="mb-6 flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white">Deployments</h1>
        <p class="mt-2 text-gray-600 dark:text-gray-400">Monitor deployment status and history</p>
      </div>
      <button @click="fetchDeployments" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition">
        Refresh
      </button>
    </div>

    <!-- Filters -->
    <div class="mb-6">
      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Filter by Environment</label>
      <select 
        v-model="selectedEnvironment"
        class="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
      >
        <option value="">All Environments</option>
        <option v-for="env in environments" :key="env" :value="env">{{ env }}</option>
      </select>
    </div>

    <!-- Error State -->
    <div v-if="error" class="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
      <div class="flex items-start">
        <span class="text-red-600 dark:text-red-400 text-xl mr-3">⚠</span>
        <div>
          <h3 class="font-semibold text-red-900 dark:text-red-200">Error Loading Deployments</h3>
          <p class="text-red-700 dark:text-red-300 text-sm mt-1">{{ error }}</p>
          <button @click="fetchDeployments" class="mt-2 text-sm text-red-600 dark:text-red-400 underline hover:no-underline">
            Retry
          </button>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading && !error" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      <p class="mt-4 text-gray-600 dark:text-gray-400">Loading deployments...</p>
    </div>

    <!-- Deployments Table -->
    <div v-if="!loading" class="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div v-if="filteredDeployments.length === 0" class="text-center py-12">
        <div class="text-6xl mb-4">🚀</div>
        <h3 class="text-xl font-semibold text-gray-900 dark:text-white">No Deployments Found</h3>
        <p class="text-gray-600 dark:text-gray-400 mt-2">No deployments match your filter criteria</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Application</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Environment</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Version</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Replicas</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Deployed At</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">URL</th>
            </tr>
          </thead>
          <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            <tr v-for="deployment in filteredDeployments" :key="deployment.id" class="hover:bg-gray-50 dark:hover:bg-gray-700 transition">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="font-medium text-gray-900 dark:text-white">{{ deployment.application }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="['px-2 py-1 text-xs rounded-full', getEnvColor(deployment.environment)]">
                  {{ deployment.environment }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                {{ deployment.version }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="['px-2 py-1 text-xs rounded-full', getStatusColor(deployment.status)]">
                  {{ deployment.status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                {{ deployment.readyReplicas || 0 }}/{{ deployment.desiredReplicas || 0 }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                {{ deployment.deployedAt }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm">
                <a 
                  v-if="deployment.url" 
                  :href="deployment.url" 
                  target="_blank"
                  class="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Visit
                </a>
                <span v-else class="text-gray-400">—</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
