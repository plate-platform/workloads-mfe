<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import workloadsApi from '../services/workloadsApi'
import { usePermissions } from '../composables/usePermissions'
import { PageHeader, Card, Button, LoadingSpinner, EmptyState, StatusBadge, SearchInput } from '../components/common'
import { 
  ArrowLeftIcon, 
  ArrowPathIcon, 
  CubeIcon, 
  ServerStackIcon,
  Cog6ToothIcon,
  CloudIcon,
  BuildingOfficeIcon,
  TagIcon
} from '@heroicons/vue/24/outline'

const route = useRoute()
const router = useRouter()
const { canCreateApplication } = usePermissions()

// Route params
const envName = computed(() => route.params.name)

// State
const environment = ref(null)
const apps = ref([])
const loading = ref(true)
const loadingApps = ref(false)
const error = ref(null)
const searchQuery = ref('')

// Hardcoded environment settings (for now)
const envSettings = computed(() => {
  const envType = envName.value?.toLowerCase()
  
  // Determine platform based on environment name patterns
  let platform = 'Default Platform'
  let cluster = 'default-cluster'
  let region = 'us-east-1'
  let provider = 'AWS'
  
  if (envType?.includes('dev')) {
    platform = 'Development Platform'
    cluster = 'dev-cluster'
  } else if (envType?.includes('qa') || envType?.includes('test')) {
    platform = 'QA Platform'
    cluster = 'qa-cluster'
  } else if (envType?.includes('uat') || envType?.includes('staging')) {
    platform = 'Staging Platform'
    cluster = 'staging-cluster'
  } else if (envType?.includes('prod')) {
    platform = 'Production Platform'
    cluster = 'prod-cluster'
    region = 'us-east-1, us-west-2'
  }
  
  return {
    platform,
    cluster,
    region,
    provider,
    namespace: envName.value,
    resourceQuota: envType?.includes('prod') ? 'large' : envType?.includes('qa') ? 'medium' : 'small'
  }
})

// Filter apps by search query
const filteredApps = computed(() => {
  if (!searchQuery.value) return apps.value
  const query = searchQuery.value.toLowerCase()
  return apps.value.filter(app => 
    app.name?.toLowerCase().includes(query) ||
    app.image?.toLowerCase().includes(query)
  )
})

async function fetchEnvironmentDetails() {
  try {
    loading.value = true
    error.value = null
    
    // Get environment info
    const environments = await workloadsApi.listEnvironments()
    environment.value = environments.find(e => e.name === envName.value) || {
      name: envName.value,
      type: getEnvType(envName.value),
      status: 'active'
    }
    
    // Fetch apps
    await fetchApps()
  } catch (err) {
    error.value = err.message
    console.error('Failed to fetch environment:', err)
  } finally {
    loading.value = false
  }
}

async function fetchApps() {
  try {
    loadingApps.value = true
    const data = await workloadsApi.listApplications({ environment: envName.value })
    apps.value = data || []
  } catch (err) {
    console.error('Failed to fetch apps:', err)
    apps.value = []
  } finally {
    loadingApps.value = false
  }
}

function getEnvType(name) {
  const n = name?.toLowerCase()
  if (n?.includes('prod')) return 'production'
  if (n?.includes('staging') || n?.includes('uat')) return 'staging'
  if (n?.includes('qa') || n?.includes('test')) return 'test'
  return 'dev'
}

function goBack() {
  router.push({ name: 'Dashboard' })
}

function viewApp(app) {
  router.push({ 
    name: 'AppDetail', 
    params: { env: envName.value, name: app.name } 
  })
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
    case 'running':
    case 'healthy':
    case 'live':
      return 'bg-gradient-to-br from-emerald-500 to-green-600'
    case 'stopped':
    case 'inactive':
      return 'bg-gradient-to-br from-slate-400 to-slate-500'
    case 'error':
    case 'failed':
      return 'bg-gradient-to-br from-red-500 to-rose-600'
    default:
      return 'bg-gradient-to-br from-blue-500 to-indigo-600'
  }
}

onMounted(() => {
  fetchEnvironmentDetails()
})
</script>

<template>
  <div class="page-container">
    <!-- Page Header -->
    <PageHeader
      :title="envName"
      subtitle="Environment details and deployed applications"
    >
      <template #actions>
        <Button variant="secondary" size="md" @click="goBack">
          <template #icon>
            <ArrowLeftIcon class="h-4 w-4" />
          </template>
          Back to Environments
        </Button>
        <Button variant="secondary" size="md" @click="fetchEnvironmentDetails" :disabled="loading">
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
          <p class="font-medium text-red-800 dark:text-red-200">Failed to load environment</p>
          <p class="text-sm text-red-700 dark:text-red-300 mt-0.5">{{ error }}</p>
        </div>
        <button @click="fetchEnvironmentDetails" class="text-sm text-red-600 dark:text-red-400 hover:underline">Retry</button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center py-16">
      <LoadingSpinner text="Loading environment..." />
    </div>

    <template v-if="!loading && !error">
      <!-- Environment Info Cards -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <!-- Status Card -->
        <Card>
          <div class="flex items-center gap-4">
            <div :class="['h-12 w-12 rounded-xl flex items-center justify-center shadow-lg', 
              environment?.status === 'active' ? 'bg-gradient-to-br from-emerald-500 to-green-600' : 'bg-gradient-to-br from-slate-400 to-slate-500']">
              <CloudIcon class="h-6 w-6 text-white" />
            </div>
            <div>
              <p class="text-sm text-slate-500 dark:text-slate-400">Status</p>
              <div class="flex items-center gap-2 mt-1">
                <StatusBadge :status="environment?.status || 'active'" />
                <span :class="['badge', getTypeBadge(environment?.type)]">{{ environment?.type || 'dev' }}</span>
              </div>
            </div>
          </div>
        </Card>

        <!-- Platform Card -->
        <Card>
          <div class="flex items-center gap-4">
            <div class="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
              <BuildingOfficeIcon class="h-6 w-6 text-white" />
            </div>
            <div>
              <p class="text-sm text-slate-500 dark:text-slate-400">Platform</p>
              <p class="text-base font-semibold text-slate-900 dark:text-white mt-0.5">{{ envSettings.platform }}</p>
            </div>
          </div>
        </Card>

        <!-- Cluster Card -->
        <Card>
          <div class="flex items-center gap-4">
            <div class="h-12 w-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg">
              <ServerStackIcon class="h-6 w-6 text-white" />
            </div>
            <div>
              <p class="text-sm text-slate-500 dark:text-slate-400">Cluster</p>
              <p class="text-base font-semibold text-slate-900 dark:text-white mt-0.5">{{ envSettings.cluster }}</p>
            </div>
          </div>
        </Card>
      </div>

      <!-- Settings Section -->
      <Card class="mb-8">
        <div class="flex items-center gap-2 mb-4">
          <Cog6ToothIcon class="h-5 w-5 text-slate-400" />
          <h3 class="text-lg font-semibold text-slate-900 dark:text-white">Environment Settings</h3>
        </div>
        
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">Provider</p>
            <p class="text-sm font-medium text-slate-900 dark:text-white mt-1">{{ envSettings.provider }}</p>
          </div>
          <div>
            <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">Region</p>
            <p class="text-sm font-medium text-slate-900 dark:text-white mt-1">{{ envSettings.region }}</p>
          </div>
          <div>
            <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">Namespace</p>
            <code class="text-xs bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded text-slate-600 dark:text-slate-300 mt-1 block">
              {{ envSettings.namespace }}
            </code>
          </div>
          <div>
            <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">Resource Quota</p>
            <span :class="[
              'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium mt-1',
              envSettings.resourceQuota === 'large' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' :
              envSettings.resourceQuota === 'medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400' :
              'bg-slate-100 text-slate-700 dark:bg-slate-600 dark:text-slate-300'
            ]">
              {{ envSettings.resourceQuota }}
            </span>
          </div>
        </div>
      </Card>

      <!-- Applications Section -->
      <div class="mb-6">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-slate-900 dark:text-white">
            Applications
            <span class="text-sm font-normal text-slate-500 dark:text-slate-400 ml-2">
              ({{ filteredApps.length }})
            </span>
          </h3>
          <SearchInput
            v-model="searchQuery"
            placeholder="Search applications..."
            class="w-64"
          />
        </div>

        <!-- Loading Apps -->
        <div v-if="loadingApps" class="flex items-center justify-center py-12">
          <LoadingSpinner text="Loading applications..." />
        </div>

        <!-- Empty State -->
        <EmptyState
          v-else-if="apps.length === 0"
          title="No applications deployed"
          description="No applications are currently deployed to this environment."
        >
          <template #icon>
            <CubeIcon class="w-12 h-12 text-slate-400" />
          </template>
        </EmptyState>

        <!-- No Results -->
        <EmptyState
          v-else-if="filteredApps.length === 0"
          title="No matching applications"
          :description="'No applications match your search: ' + searchQuery"
        >
          <template #icon>
            <CubeIcon class="w-12 h-12 text-slate-400" />
          </template>
          <template #action>
            <Button variant="secondary" @click="searchQuery = ''">Clear Search</Button>
          </template>
        </EmptyState>

        <!-- Apps Grid -->
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <button
            v-for="app in filteredApps"
            :key="app.id || app.name"
            @click="viewApp(app)"
            class="text-left group"
          >
            <Card hover class="h-full transition-all duration-200 group-hover:border-emerald-300 dark:group-hover:border-emerald-700">
              <div class="flex items-start justify-between mb-4">
                <div :class="['h-12 w-12 rounded-xl flex items-center justify-center shadow-lg', getStatusClass(app.status)]">
                  <CubeIcon class="h-6 w-6 text-white" />
                </div>
                <StatusBadge :status="app.status || 'running'" />
              </div>
              
              <h4 class="text-lg font-semibold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                {{ app.name }}
              </h4>
              <p class="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                {{ app.description || 'No description' }}
              </p>
              
              <div class="flex items-center justify-between mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <code class="text-xs bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded text-slate-600 dark:text-slate-300 truncate max-w-[60%]">
                  {{ app.image || 'N/A' }}
                </code>
                <span class="text-xs text-slate-400">{{ app.replicas || 1 }} replica(s)</span>
              </div>
            </Card>
          </button>
        </div>
      </div>
    </template>
  </div>
</template>
