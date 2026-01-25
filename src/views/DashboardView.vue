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
  // Returns SVG path data for icons
  switch (status) {
    case 'healthy': return '<circle cx="12" cy="12" r="10" fill="currentColor" class="text-green-500"/>'
    case 'warning': return '<path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" stroke="currentColor" fill="none" stroke-width="2"/>'
    case 'unhealthy': return '<path d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" fill="none" stroke-width="2"/>'
    default: return '<circle cx="12" cy="12" r="10" stroke="currentColor" fill="none" stroke-width="2"/>'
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
  <div class="page-container">
    <!-- Page Header -->
    <div class="mb-8">
      <h1 class="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">Dashboard</h1>
      <p class="mt-1 text-slate-500 dark:text-slate-400">Monitor your applications and infrastructure</p>
    </div>

    <!-- Error State -->
    <div v-if="error" class="alert alert-error mb-6">
      <svg class="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <div class="flex-1">
        <p class="font-medium text-red-800 dark:text-red-200">Failed to load dashboard</p>
        <p class="text-sm text-red-700 dark:text-red-300 mt-0.5">{{ error }}</p>
      </div>
      <button @click="fetchDashboardData" class="btn btn-ghost text-red-600 dark:text-red-400 text-sm">
        Retry
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading && !error" class="flex flex-col items-center justify-center py-16">
      <div class="w-10 h-10 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <p class="mt-4 text-sm text-slate-500 dark:text-slate-400">Loading dashboard...</p>
    </div>

    <!-- Dashboard Content -->
    <div v-if="!loading || error" class="space-y-8 animate-fade-in">
      <!-- Stats Grid -->
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 stagger-children">
        <div class="stat-card group">
          <div class="flex items-center justify-between">
            <span class="stat-label">Projects</span>
            <div class="icon-container icon-container-blue group-hover:scale-110 transition-transform">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
          </div>
          <p class="stat-value tabular-nums">{{ stats.totalProjects || 0 }}</p>
        </div>

        <div class="stat-card group">
          <div class="flex items-center justify-between">
            <span class="stat-label">Deployments</span>
            <div class="icon-container icon-container-purple group-hover:scale-110 transition-transform">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
              </svg>
            </div>
          </div>
          <p class="stat-value tabular-nums">{{ stats.totalDeployments || 0 }}</p>
        </div>

        <div class="stat-card group">
          <div class="flex items-center justify-between">
            <span class="stat-label">Active</span>
            <div class="icon-container icon-container-green group-hover:scale-110 transition-transform">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p class="stat-value tabular-nums text-emerald-600 dark:text-emerald-400">{{ stats.activeDeployments || 0 }}</p>
        </div>

        <div class="stat-card group">
          <div class="flex items-center justify-between">
            <span class="stat-label">Success Rate</span>
            <div class="icon-container icon-container-blue group-hover:scale-110 transition-transform">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>
          <p class="stat-value tabular-nums">{{ stats.successRate?.toFixed(1) || 0 }}<span class="text-xl">%</span></p>
        </div>

        <div class="stat-card group">
          <div class="flex items-center justify-between">
            <span class="stat-label">Environments</span>
            <div class="icon-container icon-container-gray group-hover:scale-110 transition-transform">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
              </svg>
            </div>
          </div>
          <p class="stat-value tabular-nums">{{ stats.totalEnvironments || 0 }}</p>
        </div>
      </div>

      <!-- System Health -->
      <div class="card">
        <div class="flex items-center justify-between mb-5">
          <h2 class="text-base font-semibold text-slate-900 dark:text-white">System Status</h2>
          <button @click="fetchDashboardData" class="btn btn-ghost text-xs">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <div 
            v-for="(status, name) in health" 
            :key="name"
            class="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-colors"
          >
            <div :class="[
              'w-2.5 h-2.5 rounded-full shrink-0',
              status === 'healthy' ? 'bg-emerald-500' : status === 'warning' ? 'bg-amber-500' : status === 'unhealthy' ? 'bg-red-500' : 'bg-slate-300 dark:bg-slate-600'
            ]"></div>
            <div class="min-w-0">
              <p class="text-xs font-medium text-slate-900 dark:text-white truncate capitalize">{{ name.replace(/([A-Z])/g, ' $1').trim() }}</p>
              <p :class="[
                'text-xs capitalize',
                status === 'healthy' ? 'text-emerald-600 dark:text-emerald-400' : status === 'warning' ? 'text-amber-600 dark:text-amber-400' : status === 'unhealthy' ? 'text-red-600 dark:text-red-400' : 'text-slate-500'
              ]">{{ status }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div>
        <h2 class="text-base font-semibold text-slate-900 dark:text-white mb-4">Quick Actions</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <router-link to="/projects" class="card-interactive group">
            <div class="flex items-center justify-between mb-4">
              <div class="icon-container icon-container-blue group-hover:scale-110 transition-transform">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <svg class="w-5 h-5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </div>
            <h3 class="font-semibold text-slate-900 dark:text-white mb-1">Manage Projects</h3>
            <p class="text-sm text-slate-500 dark:text-slate-400">View and manage all your applications</p>
          </router-link>

          <router-link to="/deployments" class="card-interactive group">
            <div class="flex items-center justify-between mb-4">
              <div class="icon-container icon-container-green group-hover:scale-110 transition-transform">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                </svg>
              </div>
              <svg class="w-5 h-5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </div>
            <h3 class="font-semibold text-slate-900 dark:text-white mb-1">View Deployments</h3>
            <p class="text-sm text-slate-500 dark:text-slate-400">Monitor deployment status and history</p>
          </router-link>

          <router-link to="/environments" class="card-interactive group">
            <div class="flex items-center justify-between mb-4">
              <div class="icon-container icon-container-purple group-hover:scale-110 transition-transform">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                </svg>
              </div>
              <svg class="w-5 h-5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </div>
            <h3 class="font-semibold text-slate-900 dark:text-white mb-1">Manage Environments</h3>
            <p class="text-sm text-slate-500 dark:text-slate-400">Configure dev, staging, and production</p>
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Component-specific overrides */
</style>
