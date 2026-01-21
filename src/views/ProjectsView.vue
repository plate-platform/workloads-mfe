<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import workloadsApi from '../services/workloadsApi'

const router = useRouter()
const projects = ref([])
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

const environments = computed(() => {
  const envSet = new Set()
  projects.value.forEach(project => {
    project.environments?.forEach(env => envSet.add(env))
  })
  return Array.from(envSet).sort()
})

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

function getStatusColor(status) {
  switch (status) {
    case 'active': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
    case 'inactive': return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
    case 'building': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
    default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
  }
}

function getRuntimeIcon(runtime) {
  const icons = {
    'nodejs': '🟢',
    'python': '🐍',
    'java': '☕',
    'go': '🔵',
    'ruby': '💎',
    'php': '🐘',
    'dotnet': '🔷',
    'rust': '🦀',
  }
  return icons[runtime?.toLowerCase()] || '📦'
}

function viewAppDetails(projectName) {
  router.push(`/apps/${projectName}`)
}

onMounted(() => {
  fetchProjects()
})
</script>

<template>
  <div class="p-6">
    <div class="mb-6 flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white">Projects</h1>
        <p class="mt-2 text-gray-600 dark:text-gray-400">Manage your applications and services</p>
      </div>
      <button @click="fetchProjects" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition">
        Refresh
      </button>
    </div>

    <!-- Filters -->
    <div class="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Search</label>
        <input 
          v-model="searchQuery"
          type="text" 
          placeholder="Search projects..." 
          class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Environment</label>
        <select 
          v-model="selectedEnvironment"
          class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Environments</option>
          <option v-for="env in environments" :key="env" :value="env">{{ env }}</option>
        </select>
      </div>
    </div>

    <!-- Error State -->
    <div v-if="error" class="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
      <div class="flex items-start">
        <span class="text-red-600 dark:text-red-400 text-xl mr-3">⚠</span>
        <div>
          <h3 class="font-semibold text-red-900 dark:text-red-200">Error Loading Projects</h3>
          <p class="text-red-700 dark:text-red-300 text-sm mt-1">{{ error }}</p>
          <button @click="fetchProjects" class="mt-2 text-sm text-red-600 dark:text-red-400 underline hover:no-underline">
            Retry
          </button>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading && !error" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      <p class="mt-4 text-gray-600 dark:text-gray-400">Loading projects...</p>
    </div>

    <!-- Projects List -->
    <div v-if="!loading" class="space-y-4">
      <div v-if="filteredProjects.length === 0" class="text-center py-12">
        <div class="text-6xl mb-4">📦</div>
        <h3 class="text-xl font-semibold text-gray-900 dark:text-white">No Projects Found</h3>
        <p class="text-gray-600 dark:text-gray-400 mt-2">
          {{ searchQuery || selectedEnvironment ? 'Try adjusting your filters' : 'No projects available' }}
        </p>
      </div>

      <div 
        v-for="project in filteredProjects" 
        :key="project.id"
        class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700 hover:shadow-lg transition cursor-pointer"
        @click="viewAppDetails(project.name)"
      >
        <div class="flex items-start justify-between">
          <div class="flex items-start space-x-4 flex-1">
            <div class="text-4xl">{{ getRuntimeIcon(project.runtime) }}</div>
            <div class="flex-1">
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white">{{ project.name }}</h3>
              <p class="text-sm text-gray-600 dark:text-gray-400 mt-1">{{ project.description }}</p>
              
              <div class="mt-3 flex flex-wrap gap-2">
                <span 
                  v-for="env in project.environments" 
                  :key="env"
                  class="px-2 py-1 text-xs bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 rounded"
                >
                  {{ env }}
                </span>
              </div>

              <div class="mt-3 flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                <span>Runtime: <strong>{{ project.runtime }}</strong></span>
                <span v-if="project.lastDeploy">Last Deploy: <strong>{{ project.lastDeploy }}</strong></span>
              </div>

              <div v-if="project.repository" class="mt-2">
                <a 
                  :href="project.repository" 
                  target="_blank"
                  class="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                  @click.stop
                >
                  {{ project.repository }}
                </a>
              </div>
            </div>
          </div>

          <div class="ml-4">
            <span :class="['px-3 py-1 rounded-full text-xs font-medium', getStatusColor(project.status)]">
              {{ project.status }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
