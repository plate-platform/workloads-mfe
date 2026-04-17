<template>
  <div class="page-container">
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-slate-900 dark:text-white">Import Application</h1>
      <p class="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Import your application from various sources to deploy on the platform
      </p>
    </div>

    <!-- Source Selection (Step 1) -->
    <div v-if="step === 'select-source'" class="space-y-6">
      <h2 class="text-xl font-semibold text-slate-900 dark:text-white mb-4">Select Import Source</h2>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Docker Image Option -->
        <button
          @click="selectSource('docker')"
          class="group relative bg-white dark:bg-slate-800 p-6 rounded-lg border-2 border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:shadow-lg transition-all text-left"
        >
          <div class="flex items-start space-x-4">
            <div class="flex-shrink-0">
              <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-500 transition-colors">
                <svg class="w-7 h-7 text-blue-600 group-hover:text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M13.5 3H8v5H3v4.5h5V18h4.5v-5.5H18V8h-4.5V3zm-2 2h1v5h5v1.5h-5V17h-1v-5.5H6V9h5.5V5z"/>
                </svg>
              </div>
            </div>
            <div class="flex-1">
              <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-1">Docker Image</h3>
              <p class="text-sm text-slate-600 dark:text-slate-400">
                Import a pre-built container image from Docker Hub, Harbor, or any container registry
              </p>
              <div class="mt-3 flex items-center text-xs text-slate-500 dark:text-slate-400">
                <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
                </svg>
                Quick deployment
              </div>
            </div>
          </div>
        </button>

        <!-- GitHub Source Option -->
        <button
          @click="selectSource('github')"
          class="group relative bg-white dark:bg-slate-800 p-6 rounded-lg border-2 border-slate-200 dark:border-slate-700 hover:border-green-500 hover:shadow-lg transition-all text-left"
        >
          <div class="flex items-start space-x-4">
            <div class="flex-shrink-0">
              <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center group-hover:bg-green-500 transition-colors">
                <svg class="w-7 h-7 text-green-600 group-hover:text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
              </div>
            </div>
            <div class="flex-1">
              <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-1">GitHub Repository</h3>
              <p class="text-sm text-slate-600 dark:text-slate-400">
                Import source code from GitHub and build with Cloud Native Buildpacks
              </p>
              <div class="mt-3 flex items-center text-xs text-slate-500 dark:text-slate-400">
                <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/>
                </svg>
                Automated builds
              </div>
            </div>
          </div>
        </button>

        <!-- Coming Soon Options -->
        <div class="opacity-60 cursor-not-allowed relative bg-white dark:bg-slate-800 p-6 rounded-lg border-2 border-dashed border-slate-200 dark:border-slate-700">
          <span class="absolute top-2 right-2 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded">Coming Soon</span>
          <div class="flex items-start space-x-4">
            <div class="flex-shrink-0">
              <div class="w-12 h-12 bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center">
                <svg class="w-7 h-7 text-slate-400 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/>
                </svg>
              </div>
            </div>
            <div class="flex-1">
              <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-1">GitLab / Bitbucket</h3>
              <p class="text-sm text-slate-600 dark:text-slate-400">
                Import from other Git providers
              </p>
            </div>
          </div>
        </div>

        <div class="opacity-60 cursor-not-allowed relative bg-white dark:bg-slate-800 p-6 rounded-lg border-2 border-dashed border-slate-200 dark:border-slate-700">
          <span class="absolute top-2 right-2 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded">Coming Soon</span>
          <div class="flex items-start space-x-4">
            <div class="flex-shrink-0">
              <div class="w-12 h-12 bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center">
                <svg class="w-7 h-7 text-slate-400 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
                </svg>
              </div>
            </div>
            <div class="flex-1">
              <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-1">Helm Chart</h3>
              <p class="text-sm text-slate-600 dark:text-slate-400">
                Deploy from Helm repository
              </p>
            </div>
          </div>
        </div>
      </div>

      <div class="mt-6 flex justify-end">
        <button
          @click="$router.push('/dashboard')"
          class="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-50 dark:bg-slate-900"
        >
          Cancel
        </button>
      </div>
    </div>

    <!-- Docker Image Import Form (Step 2a) -->
    <div v-if="step === 'docker-form'" class="space-y-6">
      <div class="flex items-center mb-6">
        <button @click="step = 'select-source'" class="mr-4 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:text-white">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
          </svg>
        </button>
        <div>
          <h2 class="text-xl font-semibold text-slate-900 dark:text-white">Import from Docker Image</h2>
          <p class="text-sm text-slate-600 dark:text-slate-400 mt-1">Configure your container image details</p>
        </div>
      </div>

      <div class="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-6">
        <form @submit.prevent="submitDockerImport" class="space-y-6">

          <!-- Registry -->
          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Registry *
            </label>
            <select
              v-model="dockerForm.registry"
              :disabled="loadingRegistries"
              class="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              <option value="" disabled>{{ loadingRegistries ? 'Loading registries...' : 'Select a registry' }}</option>
              <option v-for="reg in registries" :key="reg.name" :value="reg.registry">
                {{ reg.name }} ({{ reg.registry }})
              </option>
            </select>
            <p v-if="registries.length === 0 && !loadingRegistries" class="mt-1 text-xs text-amber-600 dark:text-amber-400">
              No registries configured. <router-link to="/registries" class="underline">Add a registry</router-link> first.
            </p>
          </div>

          <!-- Image Name -->
          <div class="relative">
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Image Name *
            </label>
            <input
              v-model="dockerForm.imageName"
              @input="onImageNameInput"
              @focus="showImageSuggestions = true"
              @blur="hideImageSuggestions"
              type="text"
              required
              placeholder="Start typing to search images..."
              class="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">
              <span v-if="loadingImages">Searching images...</span>
              <span v-else>Format: [namespace/]repository</span>
            </p>
            
            <!-- Autocomplete Dropdown -->
            <div
              v-if="showImageSuggestions && (availableImages.length > 0 || loadingImages)"
              class="absolute z-10 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md shadow-lg max-h-60 overflow-y-auto"
            >
              <div v-if="loadingImages" class="p-3 text-center text-sm text-slate-500 dark:text-slate-400">
                <svg class="animate-spin h-4 w-4 mx-auto mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Loading images...
              </div>
              <button
                v-else
                v-for="image in availableImages"
                :key="image"
                @mousedown.prevent="selectImage(image)"
                type="button"
                class="w-full px-4 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 text-sm text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700 last:border-b-0"
              >
                {{ image }}
              </button>
            </div>
          </div>

          <!-- Image Tag -->
          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Image Tag
            </label>
            <input
              v-model="dockerForm.imageTag"
              type="text"
              placeholder="latest"
              class="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <!-- App Name -->
          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              App Name *
            </label>
            <input
              v-model="dockerForm.appName"
              type="text"
              required
              placeholder="my-app"
              class="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">Auto-filled from image name, but you can override it</p>
          </div>

          <!-- Full Image Preview -->
          <div class="bg-slate-50 dark:bg-slate-900 rounded-md p-4">
            <p class="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">Full Image Path:</p>
            <code class="text-sm text-slate-900 dark:text-white font-mono break-all">{{ fullImagePath }}</code>
          </div>

          <!-- Actions -->
          <div class="flex justify-end space-x-3 pt-6 border-t border-slate-200 dark:border-slate-700">
            <button
              type="button"
              @click="step = 'select-source'"
              class="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-50 dark:bg-slate-900"
            >
              Back
            </button>
            <button
              type="submit"
              :disabled="submitting"
              class="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
            >
              <span v-if="submitting">Importing...</span>
              <span v-else>Import & Deploy</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- GitHub Import (Step 2b) - Navigate to Flows -->
    <div v-if="step === 'github-redirect'" class="space-y-6">
      <div class="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-8 text-center">
        <div class="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
          <svg class="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
          </svg>
        </div>
        <h2 class="text-xl font-semibold text-slate-900 dark:text-white mb-2">Navigate to Flows</h2>
        <p class="text-slate-600 dark:text-slate-400 mb-6">
          Create a build flow to import and build your GitHub repository.
          Once the build completes, it will appear in Available Apps.
        </p>
        <div class="flex justify-center space-x-3">
          <button
            @click="step = 'select-source'"
            class="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-50 dark:bg-slate-900"
          >
            Back
          </button>
          <button
            @click="navigateToFlows"
            class="inline-flex items-center px-6 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
          >
            Go to Flows
            <svg class="ml-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6"/>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Success Message -->
    <div v-if="showSuccess" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-8 max-w-md mx-4">
        <div class="text-center">
          <div class="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
          </div>
          <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-2">Application Imported!</h3>
          <p class="text-slate-600 dark:text-slate-400 mb-6">Your application has been imported successfully.</p>
          <div class="flex justify-center space-x-3">
            <button
              @click="$router.push('/apps')"
              class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              View in Available Apps
            </button>
            <button
              @click="resetForm"
              class="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-50 dark:bg-slate-900"
            >
              Import Another
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import workloadsApi from '../services/workloadsApi'

export default {
  name: 'ImportAppView',
  setup() {
    const router = useRouter()
    const step = ref('select-source') // select-source, docker-form, github-redirect
    const submitting = ref(false)
    const showSuccess = ref(false)
    const registries = ref([])
    const loadingRegistries = ref(false)
    const appNameManuallySet = ref(false)
    const availableImages = ref([])
    const loadingImages = ref(false)
    const showImageSuggestions = ref(false)
    const imageSearchTimeout = ref(null)

    const dockerForm = ref({
      appName: '',
      registry: '',
      customRegistry: '',
      imageName: '',
      imageTag: 'latest',
      requiresAuth: false,
      username: '',
      password: ''
    })

    // Load registries from API
    const fetchRegistries = async () => {
      loadingRegistries.value = true
      try {
        const response = await workloadsApi.listRegistries()
        console.log('[ImportAppView] Registries API response:', response)
        
        // The response is the parsed JSON directly, not nested in a body property
        registries.value = response.registries || []
        console.log('[ImportAppView] Registries loaded:', registries.value)
        
        // Set default registry or first one
        if (registries.value.length > 0) {
          const defaultReg = registries.value.find(r => r.is_default)
          dockerForm.value.registry = defaultReg ? defaultReg.registry : registries.value[0].registry
          console.log('[ImportAppView] Selected registry:', dockerForm.value.registry)
        }
      } catch (error) {
        console.error('Failed to load registries:', error)
      } finally {
        loadingRegistries.value = false
      }
    }

    // Search for available images from selected registry
    const searchImages = async (query) => {
      if (!dockerForm.value.registry || !query || query.length < 2) {
        availableImages.value = []
        return
      }

      loadingImages.value = true
      try {
        // Find the registry name from the registry URL
        const selectedRegistry = registries.value.find(r => r.registry === dockerForm.value.registry)
        if (!selectedRegistry) {
          console.warn('[ImportAppView] Registry not found for URL:', dockerForm.value.registry)
          return
        }

        console.log('[ImportAppView] Searching images in registry:', selectedRegistry.name, 'query:', query)
        const response = await workloadsApi.searchRegistryImages(selectedRegistry.name, query)
        availableImages.value = response.images || []
        console.log('[ImportAppView] Found images:', availableImages.value)
      } catch (error) {
        console.error('[ImportAppView] Failed to search images:', error)
        availableImages.value = []
      } finally {
        loadingImages.value = false
      }
    }

    // Handle image name input with debouncing
    const onImageNameInput = () => {
      // Clear previous timeout
      if (imageSearchTimeout.value) {
        clearTimeout(imageSearchTimeout.value)
      }

      // Debounce search by 500ms
      imageSearchTimeout.value = setTimeout(() => {
        searchImages(dockerForm.value.imageName)
      }, 500)
    }

    // Select an image from autocomplete
    const selectImage = (image) => {
      dockerForm.value.imageName = image;
      availableImages.value = [];
      showImageSuggestions.value = false;

      const parts = image.split('/');
      dockerForm.value.appName = parts[parts.length - 1];
    }

    // Hide suggestions with delay to allow click events
    const hideImageSuggestions = () => {
      setTimeout(() => {
        showImageSuggestions.value = false
      }, 200)
    }

    // Watch imageName to auto-populate appName
    watch(() => dockerForm.value.imageName, (newImageName) => {
      if (!appNameManuallySet.value && newImageName) {
        // Extract app name from image name (e.g., 'library/nginx' -> 'nginx', 'myorg/myapp' -> 'myapp')
        const parts = newImageName.split('/')
        const imageName = parts[parts.length - 1] // Get last part
        dockerForm.value.appName = imageName.toLowerCase().replace(/[^a-z0-9-]/g, '-')
      }
    })

    // Watch appName for manual changes
    watch(() => dockerForm.value.appName, (newVal, oldVal) => {
      // If user manually changes the app name, mark it as manually set
      if (oldVal !== '' && newVal !== oldVal) {
        appNameManuallySet.value = true
      }
    })

    onMounted(() => {
      fetchRegistries()
    })

    const fullImagePath = computed(() => {
      const registry = dockerForm.value.registry || 'docker.io'
      const image = dockerForm.value.imageName || 'namespace/image'
      const tag = dockerForm.value.imageTag || 'latest'
      return `${registry}/${image}:${tag}`
    })

    const selectSource = (source) => {
      if (source === 'docker') {
        step.value = 'docker-form'
      } else if (source === 'github') {
        step.value = 'github-redirect'
      }
    }

    const submitDockerImport = async () => {
      submitting.value = true
      try {
        const deploymentData = {
          name: dockerForm.value.appName,
          namespace: 'default',
          image: dockerForm.value.imageName,
          image_tag: dockerForm.value.imageTag,
          port: 8080,
          replicas: 1
        }
        
        console.log('Importing Docker image with data:', JSON.stringify(deploymentData, null, 2))
        
        const response = await workloadsApi.createImageDeployment(deploymentData)
        console.log('Deployment response:', response)
        
        showSuccess.value = true
      } catch (error) {
        console.error('Failed to import Docker image:', error)
        alert('Failed to import application: ' + error.message)
      } finally {
        submitting.value = false
      }
    }

    const navigateToFlows = () => {
      // Navigate within shell app
      if (window.__PLATE_SHELL__) {
        // Use shell navigation if available
        window.postMessage({ type: 'plate:navigate', path: '/flows/import' }, '*')
      } else {
        // Fallback to direct navigation
        window.location.href = 'http://localhost:3000/flows/import'
      }
    }

    const resetForm = () => {
      step.value = 'select-source'
      showSuccess.value = false
      appNameManuallySet.value = false
      dockerForm.value = {
        appName: '',
        registry: '',
        customRegistry: '',
        imageName: '',
        imageTag: 'latest',
        requiresAuth: false,
        username: '',
        password: ''
      }
      // Re-fetch registries and set default
      fetchRegistries()
    }

    return {
      step,
      submitting,
      showSuccess,
      dockerForm,
      registries,
      loadingRegistries,
      availableImages,
      loadingImages,
      showImageSuggestions,
      fullImagePath,
      selectSource,
      submitDockerImport,
      navigateToFlows,
      resetForm,
      onImageNameInput,
      selectImage,
      hideImageSuggestions
    }
  }
}
</script>
