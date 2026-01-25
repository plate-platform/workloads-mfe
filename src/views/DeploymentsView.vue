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

function getStatusBadge(status) {
  switch (status?.toLowerCase()) {
    case 'live': return 'badge-success'
    case 'building': return 'badge-warning'
    case 'failed': return 'badge-error'
    default: return 'badge-neutral'
  }
}

function getEnvBadge(env) {
  switch (env?.toLowerCase()) {
    case 'production': return 'badge-error'
    case 'staging': return 'badge-warning'
    case 'dev': return 'badge-info'
    default: return 'badge-neutral'
  }
}

onMounted(() => {
  fetchDeployments()
})
</script>

<template>
  <div class="page-container">
    <!-- Page Header -->
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">Deployments</h1>
        <p class="mt-1 text-slate-500 dark:text-slate-400">Monitor deployment status and history</p>
      </div>
      <button @click="fetchDeployments" class="btn btn-secondary text-sm">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        Refresh
      </button>
    </div>

    <!-- Filters -->
    <div class="mb-6">
      <select 
        v-model="selectedEnvironment"
        class="input w-auto"
      >
        <option value="">All Environments</option>
        <option v-for="env in environments" :key="env" :value="env">{{ env }}</option>
      </select>
    </div>

    <!-- Error State -->
    <div v-if="error" class="alert alert-error mb-6">
      <svg class="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <div class="flex-1">
        <p class="font-medium text-red-800 dark:text-red-200">Failed to load deployments</p>
        <p class="text-sm text-red-700 dark:text-red-300 mt-0.5">{{ error }}</p>
      </div>
      <button @click="fetchDeployments" class="btn btn-ghost text-red-600 dark:text-red-400 text-sm">
        Retry
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading && !error" class="flex flex-col items-center justify-center py-16">
      <div class="w-10 h-10 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <p class="mt-4 text-sm text-slate-500 dark:text-slate-400">Loading deployments...</p>
    </div>

    <!-- Deployments Table -->
    <div v-if="!loading" class="card p-0 overflow-hidden">
      <div v-if="filteredDeployments.length === 0" class="text-center py-16">
        <div class="flex justify-center mb-4">
          <div class="icon-container icon-container-gray p-4">
            <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
            </svg>
          </div>
        </div>
        <h3 class="text-lg font-semibold text-slate-900 dark:text-white">No deployments found</h3>
        <p class="text-slate-500 dark:text-slate-400 mt-1 text-sm">No deployments match your filter criteria</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="min-w-full">
          <thead>
            <tr class="border-b border-slate-200 dark:border-slate-700">
              <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Application</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Environment</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Version</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Replicas</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Deployed</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider"></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr v-for="deployment in filteredDeployments" :key="deployment.id" class="table-row">
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="font-medium text-slate-900 dark:text-white">{{ deployment.application }}</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="['badge', getEnvBadge(deployment.environment)]">
                  {{ deployment.environment }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <code class="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-700 dark:text-slate-300">{{ deployment.version }}</code>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="['badge', getStatusBadge(deployment.status)]">
                  {{ deployment.status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="text-sm text-slate-600 dark:text-slate-400 tabular-nums">
                  {{ deployment.readyReplicas || 0 }}/{{ deployment.desiredReplicas || 0 }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="text-sm text-slate-500 dark:text-slate-400">{{ deployment.deployedAt }}</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right">
                <a 
                  v-if="deployment.url" 
                  :href="deployment.url" 
                  target="_blank"
                  class="inline-flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                >
                  Visit
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
                <span v-else class="text-slate-300 dark:text-slate-600">—</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
