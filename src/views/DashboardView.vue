<script setup>
import { ref, onMounted } from 'vue'
import workloadsApi from '../services/workloadsApi'

const stats = ref({
  totalProjects: 0,
  totalDeployments: 0,
  activeDeployments: 0,
  successRate: 0,
  totalEnvironments: 0
})

const health = ref({
  deploymentEngine: 'loading',
  gitRepository: 'loading',
  buildPipeline: 'loading',
  monitoring: 'loading',
  loadBalancer: 'loading',
  supabase: 'loading'
})

const loading = ref(true)
const error = ref(null)

async function fetchDashboardData() {
  try {
    loading.value = true
    error.value = null
    
    const [statsData, healthData] = await Promise.all([
      workloadsApi.getDashboardStats(),
      workloadsApi.getSystemHealth()
    ])
    
    stats.value = statsData
    health.value = healthData
  } catch (err) {
    error.value = err.message
    console.error('Failed to fetch dashboard data:', err)
  } finally {
    loading.value = false
  }
}

function getHealthColor(status) {
  switch (status) {
    case 'healthy': return 'text-green-600'
    case 'warning': return 'text-yellow-600'
    case 'unhealthy': return 'text-red-600'
    default: return 'text-gray-400'
  }
}

function getHealthIcon(status) {
  switch (status) {
    case 'healthy': return '✓'
    case 'warning': return '⚠'
    case 'unhealthy': return '✗'
    default: return '○'
  }
}

onMounted(() => {
  fetchDashboardData()
  
  // Auto-refresh every 30 seconds
  const refreshInterval = window.__WORKLOADS_CONFIG__?.REFRESH_INTERVAL || 30000
  const interval = setInterval(fetchDashboardData, refreshInterval)
  
  return () => clearInterval(interval)
})
</script>

<template>
  <div class="p-6">
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white">Workloads Dashboard</h1>
      <p class="mt-2 text-gray-600 dark:text-gray-400">Monitor and manage your applications, deployments, and environments</p>
    </div>

    <!-- Error State -->
    <div v-if="error" class="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
      <div class="flex items-start">
        <span class="text-red-600 dark:text-red-400 text-xl mr-3">⚠</span>
        <div>
          <h3 class="font-semibold text-red-900 dark:text-red-200">Error Loading Dashboard</h3>
          <p class="text-red-700 dark:text-red-300 text-sm mt-1">{{ error }}</p>
          <button @click="fetchDashboardData" class="mt-2 text-sm text-red-600 dark:text-red-400 underline hover:no-underline">
            Retry
          </button>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading && !error" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      <p class="mt-4 text-gray-600 dark:text-gray-400">Loading dashboard...</p>
    </div>

    <!-- Dashboard Content -->
    <div v-if="!loading || error" class="space-y-6">
      <!-- Stats Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 dark:text-gray-400">Total Projects</p>
              <p class="text-3xl font-bold text-gray-900 dark:text-white mt-2">{{ stats.totalProjects || 0 }}</p>
            </div>
            <div class="text-4xl">📦</div>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 dark:text-gray-400">Total Deployments</p>
              <p class="text-3xl font-bold text-gray-900 dark:text-white mt-2">{{ stats.totalDeployments || 0 }}</p>
            </div>
            <div class="text-4xl">🚀</div>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 dark:text-gray-400">Active</p>
              <p class="text-3xl font-bold text-green-600 dark:text-green-400 mt-2">{{ stats.activeDeployments || 0 }}</p>
            </div>
            <div class="text-4xl">✓</div>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 dark:text-gray-400">Success Rate</p>
              <p class="text-3xl font-bold text-blue-600 dark:text-blue-400 mt-2">{{ stats.successRate?.toFixed(1) || 0 }}%</p>
            </div>
            <div class="text-4xl">📊</div>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 dark:text-gray-400">Environments</p>
              <p class="text-3xl font-bold text-gray-900 dark:text-white mt-2">{{ stats.totalEnvironments || 0 }}</p>
            </div>
            <div class="text-4xl">🌍</div>
          </div>
        </div>
      </div>

      <!-- System Health -->
      <div class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700">
        <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-4">System Health</h2>
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div class="text-center">
            <div :class="[getHealthColor(health.deploymentEngine), 'text-3xl mb-2']">
              {{ getHealthIcon(health.deploymentEngine) }}
            </div>
            <p class="text-sm text-gray-600 dark:text-gray-400">Deployment Engine</p>
            <p :class="[getHealthColor(health.deploymentEngine), 'text-xs font-medium mt-1']">
              {{ health.deploymentEngine || 'unknown' }}
            </p>
          </div>

          <div class="text-center">
            <div :class="[getHealthColor(health.gitRepository), 'text-3xl mb-2']">
              {{ getHealthIcon(health.gitRepository) }}
            </div>
            <p class="text-sm text-gray-600 dark:text-gray-400">Git Repository</p>
            <p :class="[getHealthColor(health.gitRepository), 'text-xs font-medium mt-1']">
              {{ health.gitRepository || 'unknown' }}
            </p>
          </div>

          <div class="text-center">
            <div :class="[getHealthColor(health.buildPipeline), 'text-3xl mb-2']">
              {{ getHealthIcon(health.buildPipeline) }}
            </div>
            <p class="text-sm text-gray-600 dark:text-gray-400">Build Pipeline</p>
            <p :class="[getHealthColor(health.buildPipeline), 'text-xs font-medium mt-1']">
              {{ health.buildPipeline || 'unknown' }}
            </p>
          </div>

          <div class="text-center">
            <div :class="[getHealthColor(health.monitoring), 'text-3xl mb-2']">
              {{ getHealthIcon(health.monitoring) }}
            </div>
            <p class="text-sm text-gray-600 dark:text-gray-400">Monitoring</p>
            <p :class="[getHealthColor(health.monitoring), 'text-xs font-medium mt-1']">
              {{ health.monitoring || 'unknown' }}
            </p>
          </div>

          <div class="text-center">
            <div :class="[getHealthColor(health.loadBalancer), 'text-3xl mb-2']">
              {{ getHealthIcon(health.loadBalancer) }}
            </div>
            <p class="text-sm text-gray-600 dark:text-gray-400">Load Balancer</p>
            <p :class="[getHealthColor(health.loadBalancer), 'text-xs font-medium mt-1']">
              {{ health.loadBalancer || 'unknown' }}
            </p>
          </div>

          <div v-if="health.supabase" class="text-center">
            <div :class="[getHealthColor(health.supabase), 'text-3xl mb-2']">
              {{ getHealthIcon(health.supabase) }}
            </div>
            <p class="text-sm text-gray-600 dark:text-gray-400">Supabase</p>
            <p :class="[getHealthColor(health.supabase), 'text-xs font-medium mt-1']">
              {{ health.supabase || 'unknown' }}
            </p>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <router-link to="/projects" class="block bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 p-6 rounded-lg border border-blue-200 dark:border-blue-800 transition">
          <div class="text-3xl mb-3">📦</div>
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Manage Projects</h3>
          <p class="text-sm text-gray-600 dark:text-gray-400 mt-2">View and manage all your applications</p>
        </router-link>

        <router-link to="/deployments" class="block bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 p-6 rounded-lg border border-green-200 dark:border-green-800 transition">
          <div class="text-3xl mb-3">🚀</div>
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">View Deployments</h3>
          <p class="text-sm text-gray-600 dark:text-gray-400 mt-2">Monitor deployment status and history</p>
        </router-link>

        <router-link to="/environments" class="block bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/30 p-6 rounded-lg border border-purple-200 dark:border-purple-800 transition">
          <div class="text-3xl mb-3">🌍</div>
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Manage Environments</h3>
          <p class="text-sm text-gray-600 dark:text-gray-400 mt-2">Configure dev, staging, and production</p>
        </router-link>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Additional component-specific styles if needed */
</style>
