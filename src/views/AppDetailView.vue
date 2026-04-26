<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import workloadsApi from '../services/workloadsApi'
import { usePermissions } from '../composables/usePermissions'
import { useAssistantContext } from '../composables/useAssistantContext'
import { PageHeader, Card, Button, LoadingSpinner, StatusBadge, AskAssistantButton } from '../components/common'
import { 
  ArrowLeftIcon, 
  PlayIcon, 
  StopIcon, 
  ArrowPathIcon,
  CubeIcon,
  ServerStackIcon,
  ClockIcon,
  TagIcon
} from '@heroicons/vue/24/outline'

const route = useRoute()
const router = useRouter()
const { canManageDeployments, isAdmin, isEditor } = usePermissions()

// Route params
const appName = computed(() => route.params.name)
const envName = computed(() => route.params.env)

// State
const app = ref(null)
const loading = ref(true)
const error = ref(null)
const actionLoading = ref(false)
const actionMessage = ref(null)
const actionError = ref(null)

// Tell the assistant which app + namespace the user is currently viewing.
// The composable redacts obvious secrets and republishes when these change.
useAssistantContext({
  scope: 'app-detail',
  entity: () => `${envName.value}/${appName.value}`,
  data: () => app.value && {
    name: app.value.name,
    namespace: envName.value,
    status: app.value.status,
    replicas: app.value.replicas,
    desiredReplicas: app.value.desiredReplicas,
    version: app.value.version,
    runtime: app.value.runtime,
    repository: app.value.repository,
  },
})

async function fetchAppDetails() {
  try {
    loading.value = true
    error.value = null
    
    // Get app details from the applications list filtered by environment
    const apps = await workloadsApi.listApplications({ environment: envName.value })
    app.value = apps.find(a => a.name === appName.value) || null
    
    if (!app.value) {
      // Try to get from app status endpoint
      try {
        const status = await workloadsApi.getAppStatus(appName.value)
        const envData = status.environments?.find(e => e.name === envName.value)
        if (envData) {
          app.value = {
            name: status.name,
            environment: envName.value,
            status: envData.status,
            replicas: envData.readyReplicas,
            desiredReplicas: envData.desiredReplicas,
            version: envData.version,
            runtime: status.runtime,
            repository: status.repository,
            lastDeploy: status.lastDeploy
          }
        }
      } catch (e) {
        console.log('App status endpoint not available')
      }
    }
  } catch (err) {
    error.value = err.message
    console.error('Failed to fetch app details:', err)
  } finally {
    loading.value = false
  }
}

async function performAction(action) {
  try {
    actionLoading.value = true
    actionError.value = null
    actionMessage.value = null
    
    let result
    switch (action) {
      case 'start':
        result = await workloadsApi.startApp(appName.value, envName.value)
        break
      case 'stop':
        result = await workloadsApi.stopApp(appName.value, envName.value)
        break
      case 'restart':
        result = await workloadsApi.restartApp(appName.value, envName.value)
        break
      default:
        throw new Error('Unknown action')
    }
    
    actionMessage.value = result.message || `${action.charAt(0).toUpperCase() + action.slice(1)} initiated successfully`
    
    // Refresh after action
    setTimeout(fetchAppDetails, 2000)
  } catch (err) {
    actionError.value = err.message
    console.error(`Failed to ${action} app:`, err)
  } finally {
    actionLoading.value = false
  }
}

async function scaleApp(replicas) {
  try {
    actionLoading.value = true
    actionError.value = null
    actionMessage.value = null
    
    await workloadsApi.scaleApp(appName.value, envName.value, replicas)
    actionMessage.value = `Scaled to ${replicas} replicas`
    
    setTimeout(fetchAppDetails, 2000)
  } catch (err) {
    actionError.value = err.message
    console.error('Failed to scale app:', err)
  } finally {
    actionLoading.value = false
  }
}

function goBack() {
  router.push({ name: 'EnvironmentDetail', params: { name: envName.value } })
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
    case 'deploying':
    case 'starting':
      return 'bg-gradient-to-br from-amber-500 to-orange-600'
    default:
      return 'bg-gradient-to-br from-blue-500 to-indigo-600'
  }
}

onMounted(() => {
  fetchAppDetails()
})
</script>

<template>
  <div class="page-container">
    <!-- Page Header -->
    <PageHeader
      :title="appName"
      :subtitle="'Application in ' + envName + ' environment'"
    >
      <template #actions>
        <AskAssistantButton
          variant="primary"
          :prompt="`Tell me about app ${appName} in ${envName} — current status, replicas, and any issues to look at.`"
          auto-submit
        >Ask AI about this app</AskAssistantButton>
        <Button variant="secondary" size="md" @click="goBack">
          <template #icon>
            <ArrowLeftIcon class="h-4 w-4" />
          </template>
          Back to {{ envName }}
        </Button>
        <Button variant="secondary" size="md" @click="fetchAppDetails" :disabled="loading">
          <template #icon>
            <ArrowPathIcon class="h-4 w-4" />
          </template>
          Refresh
        </Button>
      </template>
    </PageHeader>

    <!-- Action Messages -->
    <div v-if="actionMessage" class="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20 p-4 mb-6">
      <div class="flex items-center gap-3">
        <svg class="w-5 h-5 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p class="text-emerald-700 dark:text-emerald-300">{{ actionMessage }}</p>
      </div>
    </div>

    <div v-if="actionError" class="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4 mb-6">
      <div class="flex items-center gap-3">
        <svg class="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p class="text-red-700 dark:text-red-300">{{ actionError }}</p>
      </div>
    </div>

    <!-- Error State -->
    <div v-if="error" class="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4 mb-6">
      <div class="flex items-start gap-3">
        <svg class="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div class="flex-1">
          <p class="font-medium text-red-800 dark:text-red-200">Failed to load application</p>
          <p class="text-sm text-red-700 dark:text-red-300 mt-0.5">{{ error }}</p>
        </div>
        <button @click="fetchAppDetails" class="text-sm text-red-600 dark:text-red-400 hover:underline">Retry</button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="flex items-center justify-center py-16">
      <LoadingSpinner text="Loading application details..." />
    </div>

    <!-- App Not Found -->
    <div v-if="!loading && !app && !error" class="text-center py-16">
      <div class="flex justify-center mb-4">
        <div class="h-16 w-16 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
          <CubeIcon class="h-8 w-8 text-slate-400" />
        </div>
      </div>
      <h3 class="text-lg font-semibold text-slate-900 dark:text-white">Application Not Found</h3>
      <p class="text-slate-500 dark:text-slate-400 mt-1 text-sm">The application "{{ appName }}" was not found in {{ envName }}</p>
      <Button variant="secondary" class="mt-4" @click="goBack">
        Back to Environment
      </Button>
    </div>

    <!-- App Details -->
    <div v-if="!loading && app" class="space-y-6">
      <!-- App Info Card -->
      <Card>
        <div class="flex items-start gap-6">
          <div :class="['h-16 w-16 rounded-xl flex items-center justify-center shadow-lg shrink-0', getStatusClass(app.status)]">
            <CubeIcon class="h-8 w-8 text-white" />
          </div>
          
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-3 mb-2">
              <h2 class="text-xl font-semibold text-slate-900 dark:text-white">{{ app.name }}</h2>
              <StatusBadge :status="app.status || 'unknown'" />
            </div>
            
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div>
                <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">Environment</p>
                <p class="text-sm font-medium text-slate-900 dark:text-white mt-1">{{ envName }}</p>
              </div>
              <div>
                <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">Replicas</p>
                <p class="text-sm font-medium text-slate-900 dark:text-white mt-1">
                  {{ app.replicas || app.readyReplicas || 0 }}/{{ app.desiredReplicas || app.replicas || 1 }}
                </p>
              </div>
              <div>
                <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">Runtime</p>
                <p class="text-sm font-medium text-slate-900 dark:text-white mt-1">{{ app.runtime || 'nodejs' }}</p>
              </div>
              <div>
                <p class="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">Image</p>
                <code class="text-xs bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded text-slate-600 dark:text-slate-300 mt-1 block truncate">
                  {{ app.image || 'N/A' }}
                </code>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <!-- Actions Card -->
      <Card v-if="isEditor">
        <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">Actions</h3>
        
        <div class="flex flex-wrap gap-3">
          <Button 
            variant="success" 
            @click="performAction('start')" 
            :disabled="actionLoading || app.status === 'running'"
          >
            <template #icon>
              <PlayIcon class="h-4 w-4" />
            </template>
            Start
          </Button>
          
          <Button 
            variant="danger" 
            @click="performAction('stop')" 
            :disabled="actionLoading || app.status === 'stopped'"
          >
            <template #icon>
              <StopIcon class="h-4 w-4" />
            </template>
            Stop
          </Button>
          
          <Button 
            variant="secondary" 
            @click="performAction('restart')" 
            :disabled="actionLoading"
          >
            <template #icon>
              <ArrowPathIcon class="h-4 w-4" />
            </template>
            Restart
          </Button>
        </div>

        <!-- Scale Controls -->
        <div v-if="canManageDeployments" class="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
          <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Scale Replicas</label>
          <div class="flex items-center gap-3">
            <input 
              type="number" 
              min="0" 
              max="10" 
              :value="app.desiredReplicas || app.replicas || 1"
              @change="scaleApp(parseInt($event.target.value))"
              :disabled="actionLoading"
              class="input w-24"
            />
            <span class="text-sm text-slate-500 dark:text-slate-400">replicas</span>
            <div v-if="actionLoading" class="ml-2">
              <LoadingSpinner size="sm" />
            </div>
          </div>
        </div>
      </Card>

      <!-- Details Card -->
      <Card>
        <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">Details</h3>
        
        <div class="space-y-4">
          <div class="flex items-center gap-3">
            <ServerStackIcon class="h-5 w-5 text-slate-400" />
            <span class="text-sm text-slate-500 dark:text-slate-400 w-24">Namespace</span>
            <span class="text-sm font-medium text-slate-900 dark:text-white">{{ app.namespace || envName }}</span>
          </div>
          
          <div class="flex items-center gap-3">
            <TagIcon class="h-5 w-5 text-slate-400" />
            <span class="text-sm text-slate-500 dark:text-slate-400 w-24">Version</span>
            <code class="text-xs bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded text-slate-600 dark:text-slate-300">
              {{ app.version || 'latest' }}
            </code>
          </div>
          
          <div v-if="app.lastDeploy" class="flex items-center gap-3">
            <ClockIcon class="h-5 w-5 text-slate-400" />
            <span class="text-sm text-slate-500 dark:text-slate-400 w-24">Last Deploy</span>
            <span class="text-sm font-medium text-slate-900 dark:text-white">{{ app.lastDeploy }}</span>
          </div>
          
          <div v-if="app.repository" class="flex items-center gap-3">
            <svg class="h-5 w-5 text-slate-400" fill="currentColor" viewBox="0 0 24 24">
              <path fill-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clip-rule="evenodd" />
            </svg>
            <span class="text-sm text-slate-500 dark:text-slate-400 w-24">Repository</span>
            <a :href="app.repository" target="_blank" class="text-sm text-blue-600 dark:text-blue-400 hover:underline">
              {{ app.repository }}
            </a>
          </div>
        </div>
      </Card>
    </div>
  </div>
</template>
