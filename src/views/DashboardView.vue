<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import workloadsApi from '../services/workloadsApi'
import { PageHeader, Card, Button, LoadingSpinner, EmptyState, StatusBadge } from '../components/common'
import { CloudIcon, ArrowPathIcon } from '@heroicons/vue/24/outline'

const router = useRouter()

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

function selectEnvironment(env) {
  router.push({ name: 'EnvironmentDetail', params: { name: env.name } })
}

function getTypeBadge(type) {
  switch (type?.toLowerCase()) {
    case 'production': return 'badge-error'
    case 'staging': return 'badge-warning'
    case 'dev':
    case 'development': return 'badge-info'
    case 'test': return 'bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400 ring-1 ring-inset ring-purple-600/20'
    default: return 'badge-neutral'
  }
}

function getStatusClass(status) {
  switch (status?.toLowerCase()) {
    case 'active':
    case 'healthy':
    case 'running':
      return 'bg-gradient-to-br from-emerald-500 to-green-600'
    case 'inactive':
    case 'stopped':
      return 'bg-gradient-to-br from-slate-400 to-slate-500'
    case 'error':
    case 'failed':
      return 'bg-gradient-to-br from-red-500 to-rose-600'
    default:
      return 'bg-gradient-to-br from-blue-500 to-indigo-600'
  }
}

onMounted(() => {
  fetchEnvironments()
})
</script>

<template>
  <div class="page-container">
    <!-- Page Header -->
    <PageHeader
      title="Environments"
      subtitle="Select an environment to view deployed applications"
    >
      <template #actions>
        <Button variant="secondary" size="md" @click="fetchEnvironments" :disabled="loading">
          <template #icon>
            <ArrowPathIcon class="h-4 w-4" />
          </template>
          Refresh
        </Button>
      </template>
    </PageHeader>

    <!-- Error State -->
    <div v-if="error" class="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4 mb-6">
      <div class="flex items-start gap-3">
        <svg class="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div class="flex-1">
          <p class="font-medium text-red-800 dark:text-red-200">Failed to load environments</p>
          <p class="text-sm text-red-700 dark:text-red-300 mt-0.5">{{ error }}</p>
        </div>
        <button @click="fetchEnvironments" class="text-sm text-red-600 dark:text-red-400 hover:underline">Retry</button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center py-16">
      <LoadingSpinner text="Loading environments..." />
    </div>

    <!-- Environments Grid -->
    <template v-if="!loading && !error">
      <EmptyState
        v-if="environments.length === 0"
        title="No environments found"
        description="No environments are currently configured for this cluster."
      >
        <template #icon>
          <CloudIcon class="w-12 h-12 text-slate-400" />
        </template>
      </EmptyState>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <button
          v-for="env in environments"
          :key="env.id || env.name"
          @click="selectEnvironment(env)"
          class="text-left group"
        >
          <Card hover class="h-full transition-all duration-200 group-hover:border-blue-300 dark:group-hover:border-blue-700">
            <div class="flex items-start justify-between mb-4">
              <div :class="['h-12 w-12 rounded-xl flex items-center justify-center shadow-lg', getStatusClass(env.status)]">
                <CloudIcon class="h-6 w-6 text-white" />
              </div>
              <span :class="['badge', getTypeBadge(env.type)]">{{ env.type }}</span>
            </div>
            
            <h3 class="text-lg font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {{ env.name }}
            </h3>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
              {{ env.description || 'No description' }}
            </p>
            
            <div class="flex items-center gap-3 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <StatusBadge :status="env.status || 'active'" />
              <span class="text-xs text-slate-400">{{ env.cluster || 'default' }}</span>
            </div>
          </Card>
        </button>
      </div>
    </template>
  </div>
</template>
