<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import workloadsApi from '../services/workloadsApi'

const router = useRouter()
const projects = ref([])
const allEnvironments = ref([])
const loading = ref(true)
const error = ref(null)
const searchQuery = ref('')
const selectedEnvironment = ref('')

const filteredProjects = computed(() => {
  let filtered = projects.value

  if (searchQuery.value) {
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      p.description?.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  }

  if (selectedEnvironment.value) {
    filtered = filtered.filter(p => 
      p.environments?.includes(selectedEnvironment.value)
    )
  }

  return filtered
})

// Use environments from API, fallback to extracting from projects
const environments = computed(() => {
  if (allEnvironments.value.length > 0) {
    return allEnvironments.value.map(e => e.name).sort()
  }
  const envSet = new Set()
  projects.value.forEach(project => {
    project.environments?.forEach(env => envSet.add(env))
  })
  return Array.from(envSet).sort()
})

async function fetchEnvironments() {
  try {
    const data = await workloadsApi.listEnvironments()
    allEnvironments.value = data
  } catch (err) {
    console.error('Failed to fetch environments:', err)
  }
}

async function fetchProjects() {
  try {
    loading.value = true
    error.value = null
    const data = await workloadsApi.listProjects(selectedEnvironment.value || null)
    projects.value = data
  } catch (err) {
    error.value = err.message
    console.error('Failed to fetch projects:', err)
  } finally {
    loading.value = false
  }
}

// Refetch projects when environment filter changes
watch(selectedEnvironment, () => {
  fetchProjects()
})

function getStatusBadge(status) {
  switch (status) {
    case 'active': return 'badge-success'
    case 'inactive': return 'badge-neutral'
    case 'building': return 'badge-warning'
    default: return 'badge-neutral'
  }
}

function getRuntimeColor(runtime) {
  const colors = {
    'nodejs': 'badge-success',
    'python': 'badge-info',
    'java': 'badge-error',
    'go': 'badge-info',
    'ruby': 'badge-error',
    'php': 'bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400 ring-1 ring-inset ring-purple-600/20',
    'dotnet': 'badge-info',
    'rust': 'badge-warning',
  }
  return colors[runtime?.toLowerCase()] || 'badge-neutral'
}

function viewAppDetails(projectName) {
  router.push(`/apps/${projectName}`)
}

onMounted(() => {
  fetchEnvironments()
  fetchProjects()
})
</script>

<template>
  <div class="page-container">
    <!-- Page Header -->
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">Projects</h1>
        <p class="mt-1 text-slate-500 dark:text-slate-400">Manage your applications and services</p>
      </div>
      <button @click="fetchProjects" class="btn btn-secondary text-sm">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        Refresh
      </button>
    </div>

    <!-- Filters -->
    <div class="mb-6 flex flex-col sm:flex-row gap-4">
      <div class="flex-1">
        <div class="relative">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="Search projects..." 
            class="input pl-10"
          />
        </div>
      </div>
      <div class="sm:w-48">
        <select 
          v-model="selectedEnvironment"
          class="input"
        >
          <option value="">All Environments</option>
          <option v-for="env in environments" :key="env" :value="env">{{ env }}</option>
        </select>
      </div>
    </div>

    <!-- Error State -->
    <div v-if="error" class="alert alert-error mb-6">
      <svg class="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <div class="flex-1">
        <p class="font-medium text-red-800 dark:text-red-200">Failed to load projects</p>
        <p class="text-sm text-red-700 dark:text-red-300 mt-0.5">{{ error }}</p>
      </div>
      <button @click="fetchProjects" class="btn btn-ghost text-red-600 dark:text-red-400 text-sm">
        Retry
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading && !error" class="flex flex-col items-center justify-center py-16">
      <div class="w-10 h-10 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <p class="mt-4 text-sm text-slate-500 dark:text-slate-400">Loading projects...</p>
    </div>

    <!-- Projects List -->
    <div v-if="!loading" class="space-y-3 stagger-children">
      <div v-if="filteredProjects.length === 0" class="text-center py-16">
        <div class="flex justify-center mb-4">
          <div class="icon-container icon-container-gray p-4">
            <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
        </div>
        <h3 class="text-lg font-semibold text-slate-900 dark:text-white">No projects found</h3>
        <p class="text-slate-500 dark:text-slate-400 mt-1 text-sm">
          {{ searchQuery || selectedEnvironment ? 'Try adjusting your filters' : 'No projects available' }}
        </p>
      </div>

      <div 
        v-for="project in filteredProjects" 
        :key="project.id"
        class="card-interactive group"
        @click="viewAppDetails(project.name)"
      >
        <div class="flex items-start justify-between">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-3 mb-2">
              <h3 class="font-semibold text-slate-900 dark:text-white truncate">{{ project.name }}</h3>
              <span :class="['badge', getRuntimeColor(project.runtime)]">
                {{ project.runtime }}
              </span>
              <span :class="['badge', getStatusBadge(project.status)]">
                {{ project.status }}
              </span>
            </div>
            
            <p v-if="project.description" class="text-sm text-slate-500 dark:text-slate-400 mb-3 line-clamp-1">{{ project.description }}</p>
            
            <div class="flex flex-wrap items-center gap-3">
              <div v-if="project.environments?.length" class="flex flex-wrap gap-1.5">
                <span 
                  v-for="env in project.environments" 
                  :key="env"
                  class="badge badge-neutral"
                >
                  {{ env }}
                </span>
              </div>
              
              <span v-if="project.lastDeploy" class="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {{ project.lastDeploy }}
              </span>

              <a 
                v-if="project.repository"
                :href="project.repository" 
                target="_blank"
                class="flex items-center gap-1.5 text-xs text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors"
                @click.stop
              >
                <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
                Repository
              </a>
            </div>
          </div>

          <svg class="w-5 h-5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 group-hover:translate-x-1 transition-all shrink-0 ml-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>
