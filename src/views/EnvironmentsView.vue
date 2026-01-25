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

function getStatusBadge(status) {
  switch (status?.toLowerCase()) {
    case 'active': return 'badge-success'
    case 'inactive': return 'badge-neutral'
    default: return 'badge-neutral'
  }
}

function getTypeBadge(type) {
  const badges = {
    'production': 'badge-error',
    'staging': 'badge-warning',
    'dev': 'badge-info',
    'development': 'badge-info',
    'test': 'bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400 ring-1 ring-inset ring-purple-600/20',
  }
  return badges[type?.toLowerCase()] || 'badge-neutral'
}

onMounted(() => {
  fetchEnvironments()
})
</script>

<template>
  <div class="page-container">
    <!-- Page Header -->
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">Environments</h1>
        <p class="mt-1 text-slate-500 dark:text-slate-400">Manage your deployment environments</p>
      </div>
      <button @click="fetchEnvironments" class="btn btn-secondary text-sm">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        Refresh
      </button>
    </div>

    <!-- Error State -->
    <div v-if="error" class="alert alert-error mb-6">
      <svg class="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <div class="flex-1">
        <p class="font-medium text-red-800 dark:text-red-200">Failed to load environments</p>
        <p class="text-sm text-red-700 dark:text-red-300 mt-0.5">{{ error }}</p>
      </div>
      <button @click="fetchEnvironments" class="btn btn-ghost text-red-600 dark:text-red-400 text-sm">
        Retry
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading && !error" class="flex flex-col items-center justify-center py-16">
      <div class="w-10 h-10 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <p class="mt-4 text-sm text-slate-500 dark:text-slate-400">Loading environments...</p>
    </div>

    <!-- Environments Grid -->
    <div v-if="!loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
      <div v-if="environments.length === 0" class="col-span-full text-center py-16">
        <div class="flex justify-center mb-4">
          <div class="icon-container icon-container-gray p-4">
            <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
            </svg>
          </div>
        </div>
        <h3 class="text-lg font-semibold text-slate-900 dark:text-white">No environments found</h3>
        <p class="text-slate-500 dark:text-slate-400 mt-1 text-sm">No environments are currently configured</p>
      </div>

      <div 
        v-for="env in environments" 
        :key="env.id"
        class="card group"
      >
        <div class="flex items-center justify-between mb-4">
          <span :class="['badge', getTypeBadge(env.type)]">
            {{ env.type }}
          </span>
          <div class="flex items-center gap-2">
            <span :class="[
              'w-2 h-2 rounded-full',
              env.status === 'active' ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
            ]"></span>
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400 capitalize">{{ env.status }}</span>
          </div>
        </div>

        <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-3">{{ env.name }}</h3>
        
        <div class="space-y-2 text-sm">
          <div class="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>{{ env.region || 'local' }}</span>
          </div>

          <div v-if="env.createdAt" class="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{{ new Date(env.createdAt).toLocaleDateString() }}</span>
          </div>
        </div>

        <p v-if="env.description" class="mt-4 text-sm text-slate-500 dark:text-slate-400 line-clamp-2">
          {{ env.description }}
        </p>
      </div>
    </div>
  </div>
</template>
