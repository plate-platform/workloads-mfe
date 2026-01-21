<script setup>
import { ref, onMounted } from 'vue'
import workloadsApi from '../services/workloadsApi'

const environments = ref([])
const loading = ref(true)
const error = ref(null)

async function fetchEnvironments() {
  try {
    loading.value = true
    error.value = null
    const data = await workloadsApi.listEnvironments()
    environments.value = data
  } catch (err) {
    error.value = err.message
    console.error('Failed to fetch environments:', err)
  } finally {
    loading.value = false
  }
}

function getStatusColor(status) {
  switch (status?.toLowerCase()) {
    case 'active': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
    case 'inactive': return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
    default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
  }
}

function getTypeIcon(type) {
  const icons = {
    'production': '🔴',
    'staging': '🟡',
    'dev': '🔵',
    'development': '🔵',
    'test': '🟣',
  }
  return icons[type?.toLowerCase()] || '🌍'
}

onMounted(() => {
  fetchEnvironments()
})
</script>

<template>
  <div class="p-6">
    <div class="mb-6 flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white">Environments</h1>
        <p class="mt-2 text-gray-600 dark:text-gray-400">Manage your deployment environments</p>
      </div>
      <button @click="fetchEnvironments" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition">
        Refresh
      </button>
    </div>

    <!-- Error State -->
    <div v-if="error" class="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
      <div class="flex items-start">
        <span class="text-red-600 dark:text-red-400 text-xl mr-3">⚠</span>
        <div>
          <h3 class="font-semibold text-red-900 dark:text-red-200">Error Loading Environments</h3>
          <p class="text-red-700 dark:text-red-300 text-sm mt-1">{{ error }}</p>
          <button @click="fetchEnvironments" class="mt-2 text-sm text-red-600 dark:text-red-400 underline hover:no-underline">
            Retry
          </button>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading && !error" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      <p class="mt-4 text-gray-600 dark:text-gray-400">Loading environments...</p>
    </div>

    <!-- Environments Grid -->
    <div v-if="!loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-if="environments.length === 0" class="col-span-full text-center py-12">
        <div class="text-6xl mb-4">🌍</div>
        <h3 class="text-xl font-semibold text-gray-900 dark:text-white">No Environments Found</h3>
        <p class="text-gray-600 dark:text-gray-400 mt-2">No environments are currently configured</p>
      </div>

      <div 
        v-for="env in environments" 
        :key="env.id"
        class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700 hover:shadow-lg transition"
      >
        <div class="flex items-start justify-between mb-4">
          <div class="text-4xl">{{ getTypeIcon(env.type) }}</div>
          <span :class="['px-3 py-1 rounded-full text-xs font-medium', getStatusColor(env.status)]">
            {{ env.status }}
          </span>
        </div>

        <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">{{ env.name }}</h3>
        
        <div class="space-y-2 text-sm">
          <div class="flex justify-between">
            <span class="text-gray-600 dark:text-gray-400">Type:</span>
            <span class="font-medium text-gray-900 dark:text-white">{{ env.type }}</span>
          </div>
          
          <div class="flex justify-between">
            <span class="text-gray-600 dark:text-gray-400">Region:</span>
            <span class="font-medium text-gray-900 dark:text-white">{{ env.region || 'local' }}</span>
          </div>

          <div v-if="env.createdAt" class="flex justify-between">
            <span class="text-gray-600 dark:text-gray-400">Created:</span>
            <span class="font-medium text-gray-900 dark:text-white">{{ new Date(env.createdAt).toLocaleDateString() }}</span>
          </div>
        </div>

        <div v-if="env.description" class="mt-4 text-sm text-gray-600 dark:text-gray-400">
          {{ env.description }}
        </div>
      </div>
    </div>
  </div>
</template>
