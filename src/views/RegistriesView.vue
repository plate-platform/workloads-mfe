<template>
  <div class="page-container">
    <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Container Registries</h1>
        <p class="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Manage Docker registry credentials for pulling private images
        </p>
      </div>
      <button
        @click="showAddModal = true"
        class="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg font-medium hover:from-cyan-600 hover:to-blue-600 transition-all shadow-lg shadow-cyan-500/30"
      >
        + Add Registry
      </button>
    </div>

    <!-- Registries List -->
    <div v-if="registries.length > 0" class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="registry in registries"
        :key="registry.name"
        class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 hover:shadow-md transition-shadow"
      >
        <div class="flex items-start justify-between mb-4">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
              <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <div>
              <h3 class="font-semibold text-slate-900 dark:text-white">{{ registry.name }}</h3>
              <span class="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400">
                {{ registry.type }}
              </span>
            </div>
          </div>
          <span v-if="registry.is_default" class="px-2 py-1 text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full">
            Default
          </span>
        </div>

        <div class="space-y-2 text-sm">
          <div class="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
            <span class="truncate">{{ registry.registry || 'docker.io' }}</span>
          </div>
          <div class="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span class="truncate">{{ registry.username }}</span>
          </div>
          <div v-if="registry.description" class="text-slate-500 dark:text-slate-500 text-xs mt-2">
            {{ registry.description }}
          </div>
        </div>

        <div class="flex items-center gap-2 mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
          <button
            @click="editRegistry(registry)"
            class="flex-1 px-3 py-1.5 text-sm font-medium text-cyan-600 dark:text-cyan-400 hover:bg-cyan-50 dark:hover:bg-cyan-900/20 rounded-lg transition-colors"
          >
            Edit
          </button>
          <button
            @click="deleteRegistry(registry.name)"
            class="flex-1 px-3 py-1.5 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="text-center py-12 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
      <svg class="mx-auto h-12 w-12 text-slate-400 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
      <h3 class="mt-2 text-sm font-medium text-slate-900 dark:text-white">No registries</h3>
      <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Get started by adding a Docker registry.</p>
      <div class="mt-6">
        <button
          @click="showAddModal = true"
          class="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg font-medium hover:from-cyan-600 hover:to-blue-600 transition-all"
        >
          + Add Registry
        </button>
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <div v-if="showAddModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" @click.self="showAddModal = false">
      <div class="bg-white dark:bg-slate-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div class="sticky top-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-4">
          <h2 class="text-xl font-bold text-slate-900 dark:text-white">{{ editingRegistry ? 'Edit Registry' : 'Add Registry' }}</h2>
        </div>

        <form @submit.prevent="saveRegistry" class="p-6 space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Registry Name *
              </label>
              <input
                v-model="form.name"
                type="text"
                required
                placeholder="my-docker-hub"
                class="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Registry Type *
              </label>
              <select
                v-model="form.type"
                required
                class="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              >
                <option value="docker-hub">Docker Hub</option>
                <option value="ecr">AWS ECR</option>
                <option value="gcr">Google GCR</option>
                <option value="harbor">Harbor</option>
                <option value="private">Private Registry</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Registry URL
            </label>
            <input
              v-model="form.registry"
              type="text"
              placeholder="docker.io (auto-detected for Docker Hub)"
              class="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            />
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Username *
              </label>
              <input
                v-model="form.username"
                type="text"
                required
                placeholder="username"
                class="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Password/Token *
              </label>
              <input
                v-model="form.password"
                type="password"
                required
                placeholder="password or access token"
                class="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Email
            </label>
            <input
              v-model="form.email"
              type="email"
              placeholder="user@example.com"
              class="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Description
            </label>
            <textarea
              v-model="form.description"
              rows="2"
              placeholder="Optional description"
              class="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            ></textarea>
          </div>

          <div class="flex items-center gap-2">
            <input
              v-model="form.is_default"
              type="checkbox"
              id="is_default"
              class="w-4 h-4 text-cyan-600 bg-slate-100 dark:bg-slate-700 border-slate-300 dark:border-slate-600 rounded focus:ring-cyan-500"
            />
            <label for="is_default" class="text-sm text-slate-700 dark:text-slate-300">
              Set as default registry
            </label>
          </div>

          <div class="flex items-center gap-3 pt-4">
            <button
              type="button"
              @click="showAddModal = false"
              class="flex-1 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="isSaving"
              class="flex-1 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg font-medium hover:from-cyan-600 hover:to-blue-600 disabled:opacity-50 transition-all"
            >
              {{ isSaving ? 'Saving...' : 'Save Registry' }}
            </button>
          </div>
        </form>
      </div>
    </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'

const registries = ref([])
const showAddModal = ref(false)
const editingRegistry = ref(null)
const isSaving = ref(false)

const form = reactive({
  name: '',
  type: 'docker-hub',
  registry: '',
  username: '',
  password: '',
  email: '',
  is_default: false,
  description: ''
})

async function loadRegistries() {
  try {
    const token = window.__PLATE_AUTH_TOKEN__ || localStorage.getItem('plate_auth_token')
    const response = await fetch('http://localhost:8088/api/v1/registries', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.ok) {
      const data = await response.json()
      registries.value = data.registries || []
    }
  } catch (error) {
    console.error('Failed to load registries:', error)
  }
}

async function saveRegistry() {
  isSaving.value = true
  try {
    const token = window.__PLATE_AUTH_TOKEN__ || localStorage.getItem('plate_auth_token')
    const url = editingRegistry.value 
      ? `http://localhost:8088/api/v1/registries/${editingRegistry.value.name}`
      : 'http://localhost:8088/api/v1/registries'
    
    const response = await fetch(url, {
      method: editingRegistry.value ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(form)
    })

    if (response.ok) {
      showAddModal.value = false
      resetForm()
      loadRegistries()
    }
  } catch (error) {
    console.error('Failed to save registry:', error)
  } finally {
    isSaving.value = false
  }
}

async function deleteRegistry(name) {
  if (!confirm('Are you sure you want to delete this registry?')) return

  try {
    const token = window.__PLATE_AUTH_TOKEN__ || localStorage.getItem('plate_auth_token')
    const response = await fetch(`http://localhost:8088/api/v1/registries/${name}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (response.ok) {
      loadRegistries()
    }
  } catch (error) {
    console.error('Failed to delete registry:', error)
  }
}

function editRegistry(registry) {
  editingRegistry.value = registry
  Object.assign(form, {
    name: registry.name,
    type: registry.type,
    registry: registry.registry,
    username: registry.username,
    password: '',
    email: registry.email,
    namespace: registry.namespace,
    is_default: registry.is_default,
    description: registry.description
  })
  showAddModal.value = true
}

function resetForm() {
  editingRegistry.value = null
  Object.assign(form, {
    name: '',
    type: 'docker-hub',
    registry: '',
    username: '',
    password: '',
    email: '',
    namespace: 'default',
    is_default: false,
    description: ''
  })
}

onMounted(() => {
  loadRegistries()
})
</script>
