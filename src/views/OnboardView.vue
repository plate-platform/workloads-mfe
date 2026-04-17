<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import workloadsApi from '../services/workloadsApi.js'

const router = useRouter()

// ── Wizard state ──────────────────────────────────────────────────────────────
const currentStep = ref(1)
const STEPS = [
  { id: 1, label: 'Source' },
  { id: 2, label: 'Template' },
  { id: 3, label: 'Configure' },
  { id: 4, label: 'Review' },
]

// ── Step 1: Source ────────────────────────────────────────────────────────────
const sourceType = ref('') // 'github' | 'gitea' | 'docker'
const repoUrl = ref('')
const analyzing = ref(false)
const analyzeError = ref('')
const analyzedRepo = ref(null) // result from /import/github

const SCM_SOURCES = [
  {
    id: 'github',
    name: 'GitHub',
    description: 'Import from a GitHub repository',
    icon: `<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>`,
  },
  {
    id: 'gitea',
    name: 'Gitea',
    description: 'Import from your self-hosted Gitea',
    icon: `<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M3.26 14.4L1.55 12.7a.5.5 0 010-.7l1.7-1.7a.5.5 0 01.71 0l.84.84-2.54 2.55-.84-.84zm16.79-3.5l1.7 1.7a.5.5 0 010 .71l-1.7 1.7a.5.5 0 01-.7 0l-.84-.84 2.54-2.54.84.84zM12 2a10 10 0 100 20A10 10 0 0012 2zm0 2a8 8 0 110 16A8 8 0 0112 4zm0 2a6 6 0 100 12A6 6 0 0012 6zm0 2a4 4 0 110 8 4 4 0 010-8z"/></svg>`,
  },
  {
    id: 'docker',
    name: 'Docker Image',
    description: 'Deploy a pre-built container image',
    icon: `<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M13.98 11.08h2.12v-2.1h-2.12v2.1zm-3.02 0h2.12v-2.1h-2.12v2.1zm-3.02 0h2.12v-2.1H7.94v2.1zm3.02-2.97h2.12V5.99h-2.12v2.12zm-3.02 0h2.12V5.99H7.94v2.12zm3.02-2.99h2.12V3h-2.12v2.12zm-3.02 0h2.12V3H7.94v2.12zM22.4 11.4a4.17 4.17 0 00-.62-2.07 4.23 4.23 0 00-1.81-1.57c.1-.5.14-1 .1-1.5a5.11 5.11 0 00-.5-2l-.12-.26-.27.08a5.14 5.14 0 00-2.42 1.5 5.8 5.8 0 00-1.15 2.48H4.88C2.19 8.06 0 10.25 0 12.94v.56c0 2.69 2.19 4.88 4.88 4.88h14.24c1.47 0 2.88-.6 3.88-1.67a5.36 5.36 0 001.4-3.64v-.67z"/></svg>`,
  },
]

// Docker-specific fields
const dockerImage = ref('')
const dockerTag = ref('latest')

async function analyzeRepo() {
  if (!repoUrl.value.trim()) return
  analyzing.value = true
  analyzeError.value = ''
  analyzedRepo.value = null
  try {
    const result = await workloadsApi.importRepository(repoUrl.value.trim())
    analyzedRepo.value = result
    // Auto-select the detected template
    if (result.framework && templates.value.length) {
      selectedTemplateId.value = result.framework
    }
    // Pre-fill app name
    if (result.name) form.appName = result.name
  } catch (e) {
    analyzeError.value = e.message
  } finally {
    analyzing.value = false
  }
}

// ── Step 2: Templates ─────────────────────────────────────────────────────────
const templates = ref([])
const templatesLoading = ref(false)
const selectedTemplateId = ref('')

const selectedTemplate = computed(() => templates.value.find(t => t.id === selectedTemplateId.value) || null)

const TEMPLATE_COLORS = {
  'spring-boot': 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30',
  'flask':        'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30',
  'nodejs':       'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/30',
  'golang':       'text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-900/30',
  'generic':      'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800',
}

const TEMPLATE_ICONS = {
  'spring-boot': '☕',
  'flask':       '🐍',
  'nodejs':      '📦',
  'golang':      '🐹',
  'generic':     '⚙️',
}

async function loadTemplates() {
  templatesLoading.value = true
  try {
    const result = await workloadsApi.listTemplates()
    templates.value = Array.isArray(result) ? result : (result.body || [])
  } catch (e) {
    console.error('Failed to load templates:', e)
    // Fallback list so UI isn't broken if API is down
    templates.value = [
      { id: 'spring-boot', name: 'Spring Boot', description: 'Java microservice with Spring Boot', runtime: 'java', defaults: { servicePort: 8080 } },
      { id: 'flask', name: 'Flask', description: 'Python web app with Gunicorn', runtime: 'python', defaults: { servicePort: 5000 } },
      { id: 'nodejs', name: 'Node.js', description: 'Express.js / Node.js application', runtime: 'nodejs', defaults: { servicePort: 3000 } },
      { id: 'golang', name: 'Go', description: 'Lightweight Go microservice', runtime: 'go', defaults: { servicePort: 8080 } },
      { id: 'generic', name: 'Generic', description: 'Customisable template for any framework', runtime: 'any', defaults: { servicePort: 8080 } },
    ]
  } finally {
    templatesLoading.value = false
  }
}

// ── Step 3: Configure ─────────────────────────────────────────────────────────
const NAMESPACES = ['dev', 'qa', 'uat', 'prod']

const form = ref({
  appName: '',
  namespace: 'dev',
  imageRepository: '',
  imageTag: 'latest',
  ingressHost: '',
  envVars: [],
})

function addEnvVar() {
  form.value.envVars.push({ key: '', value: '' })
}
function removeEnvVar(i) {
  form.value.envVars.splice(i, 1)
}

// Auto-fill port hint from template
const portHint = computed(() => selectedTemplate.value?.defaults?.servicePort || 8080)

// Derive image from docker source
watch(sourceType, (type) => {
  if (type === 'docker' && dockerImage.value) {
    form.value.imageRepository = dockerImage.value
    form.value.imageTag = dockerTag.value
  }
})
watch([dockerImage, dockerTag], ([img, tag]) => {
  if (sourceType.value === 'docker') {
    form.value.imageRepository = img
    form.value.imageTag = tag
  }
})

// ── Step 4: Review & Deploy ───────────────────────────────────────────────────
const deploying = ref(false)
const deployError = ref('')
const deployResult = ref(null)

async function deploy() {
  deploying.value = true
  deployError.value = ''
  deployResult.value = null

  const envVarsMap = {}
  form.value.envVars.forEach(({ key, value }) => {
    if (key.trim()) envVarsMap[key.trim()] = value
  })

  const payload = {
    app_name: form.value.appName,
    namespace: form.value.namespace,
    template_id: selectedTemplateId.value,
    image_repository: form.value.imageRepository,
    image_tag: form.value.imageTag || 'latest',
    ingress_host: form.value.ingressHost || undefined,
    env_vars: envVarsMap,
    auto_detect: false,
  }

  // Add repository URL for SCM sources
  if (sourceType.value !== 'docker' && repoUrl.value) {
    payload.repository_url = repoUrl.value
  }

  try {
    deployResult.value = await workloadsApi.onboardProject(payload)
  } catch (e) {
    deployError.value = e.message
  } finally {
    deploying.value = false
  }
}

function goToEnvironment() {
  router.push(`/environments/${form.value.namespace}`)
}

// ── Step navigation ───────────────────────────────────────────────────────────
const canProceedStep1 = computed(() => {
  if (sourceType.value === 'docker') return dockerImage.value.trim() !== ''
  if (sourceType.value === 'github' || sourceType.value === 'gitea') return analyzedRepo.value !== null
  return false
})

const canProceedStep2 = computed(() => selectedTemplateId.value !== '')

const canProceedStep3 = computed(() =>
  form.value.appName.trim() !== '' &&
  form.value.imageRepository.trim() !== ''
)

const canProceed = computed(() => {
  if (currentStep.value === 1) return canProceedStep1.value
  if (currentStep.value === 2) return canProceedStep2.value
  if (currentStep.value === 3) return canProceedStep3.value
  return true
})

function next() {
  if (currentStep.value < 4 && canProceed.value) currentStep.value++
}
function back() {
  if (currentStep.value > 1) currentStep.value--
}

// ── Init ──────────────────────────────────────────────────────────────────────
onMounted(loadTemplates)
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

    <!-- Page header -->
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Onboard Project</h1>
      <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Deploy a project from source control or a container image to Kubernetes.</p>
    </div>

    <!-- Step indicators -->
    <div class="mb-8">
      <div class="flex items-center gap-0">
        <template v-for="(step, idx) in STEPS" :key="step.id">
          <div class="flex items-center gap-2">
            <div :class="[
              'w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-all',
              currentStep === step.id
                ? 'bg-blue-600 border-blue-600 text-white'
                : currentStep > step.id
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-slate-400 dark:text-slate-500'
            ]">
              <svg v-if="currentStep > step.id" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
              </svg>
              <span v-else>{{ step.id }}</span>
            </div>
            <span :class="[
              'text-sm font-medium hidden sm:block',
              currentStep === step.id ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
            ]">{{ step.label }}</span>
          </div>
          <div v-if="idx < STEPS.length - 1" :class="[
            'flex-1 h-px mx-3',
            currentStep > step.id ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-700'
          ]" />
        </template>
      </div>
    </div>

    <!-- ── Step 1: Source ── -->
    <div v-if="currentStep === 1" class="space-y-6">
      <h2 class="text-lg font-semibold text-slate-900 dark:text-white">Choose a source</h2>

      <!-- Source type cards -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          v-for="src in SCM_SOURCES"
          :key="src.id"
          @click="sourceType = src.id; analyzeError = ''; analyzedRepo = null"
          :class="[
            'relative flex flex-col items-start gap-3 p-5 rounded-xl border-2 text-left transition-all',
            sourceType === src.id
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-300 dark:hover:border-blue-700'
          ]"
        >
          <div :class="[
            'p-2 rounded-lg',
            sourceType === src.id ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'
          ]" v-html="src.icon" />
          <div>
            <div class="font-semibold text-slate-900 dark:text-white text-sm">{{ src.name }}</div>
            <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{{ src.description }}</div>
          </div>
          <div v-if="sourceType === src.id" class="absolute top-3 right-3">
            <div class="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center">
              <svg class="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 12 12">
                <path d="M10 3L5 8.5 2 5.5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>
              </svg>
            </div>
          </div>
        </button>
      </div>

      <!-- SCM inputs -->
      <div v-if="sourceType === 'github' || sourceType === 'gitea'" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-6 space-y-4">
        <label class="block text-sm font-medium text-slate-700 dark:text-slate-300">Repository URL</label>
        <div class="flex gap-3">
          <input
            v-model="repoUrl"
            type="url"
            :placeholder="sourceType === 'gitea' ? 'http://localhost:3180/plate/my-app' : 'https://github.com/owner/repo'"
            class="flex-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            @keydown.enter="analyzeRepo"
          />
          <button
            @click="analyzeRepo"
            :disabled="!repoUrl.trim() || analyzing"
            class="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors flex items-center gap-2"
          >
            <svg v-if="analyzing" class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
            </svg>
            {{ analyzing ? 'Analyzing…' : 'Analyze' }}
          </button>
        </div>

        <!-- Error -->
        <div v-if="analyzeError" class="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400">
          <svg class="w-4 h-4 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          {{ analyzeError }}
        </div>

        <!-- Analysis result -->
        <div v-if="analyzedRepo" class="flex items-start gap-3 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
          <svg class="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <div class="text-sm">
            <div class="font-medium text-green-800 dark:text-green-300">Repository analyzed</div>
            <div class="mt-1 text-green-700 dark:text-green-400 space-y-0.5">
              <div><span class="font-medium">Name:</span> {{ analyzedRepo.name || analyzedRepo.full_name }}</div>
              <div v-if="analyzedRepo.language"><span class="font-medium">Language:</span> {{ analyzedRepo.language }}</div>
              <div v-if="analyzedRepo.framework"><span class="font-medium">Detected framework:</span>
                <span class="ml-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-green-200 dark:bg-green-800 text-green-800 dark:text-green-200">{{ analyzedRepo.framework }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Docker inputs -->
      <div v-if="sourceType === 'docker'" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-6 space-y-4">
        <div class="grid grid-cols-3 gap-4">
          <div class="col-span-2">
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Image repository</label>
            <input
              v-model="dockerImage"
              type="text"
              placeholder="harbor.example.com/myapp or nginx"
              class="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Tag</label>
            <input
              v-model="dockerTag"
              type="text"
              placeholder="latest"
              class="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- ── Step 2: Template ── -->
    <div v-if="currentStep === 2" class="space-y-6">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold text-slate-900 dark:text-white">Select a Helm chart template</h2>
        <span v-if="analyzedRepo?.framework" class="text-xs text-slate-500 dark:text-slate-400">
          Auto-detected: <span class="font-medium text-blue-600 dark:text-blue-400">{{ analyzedRepo.framework }}</span>
        </span>
      </div>

      <div v-if="templatesLoading" class="flex items-center justify-center py-16 text-slate-400">
        <svg class="animate-spin w-6 h-6 mr-2" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
        </svg>
        Loading templates…
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <button
          v-for="tmpl in templates"
          :key="tmpl.id"
          @click="selectedTemplateId = tmpl.id"
          :class="[
            'relative flex flex-col items-start gap-3 p-5 rounded-xl border-2 text-left transition-all',
            selectedTemplateId === tmpl.id
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-300 dark:hover:border-blue-700'
          ]"
        >
          <!-- Auto-detected badge -->
          <div v-if="analyzedRepo?.framework === tmpl.id"
               class="absolute top-3 right-3 px-1.5 py-0.5 text-xs font-semibold bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 rounded">
            Detected
          </div>

          <div class="flex items-center gap-3 w-full">
            <span class="text-2xl">{{ TEMPLATE_ICONS[tmpl.id] || '📋' }}</span>
            <div>
              <div class="font-semibold text-slate-900 dark:text-white text-sm">{{ tmpl.name }}</div>
              <span :class="['text-xs px-1.5 py-0.5 rounded font-medium', TEMPLATE_COLORS[tmpl.id] || TEMPLATE_COLORS.generic]">
                {{ tmpl.runtime }}
              </span>
            </div>
          </div>

          <p class="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{{ tmpl.description }}</p>

          <div v-if="tmpl.defaults" class="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3 w-full">
            <div v-if="tmpl.defaults.servicePort"><span class="font-medium">Port:</span> {{ tmpl.defaults.servicePort }}</div>
            <div v-if="tmpl.defaults.replicas"><span class="font-medium">Replicas:</span> {{ tmpl.defaults.replicas }}</div>
          </div>

          <div v-if="selectedTemplateId === tmpl.id" class="absolute bottom-3 right-3">
            <div class="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
              <svg class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/>
              </svg>
            </div>
          </div>
        </button>
      </div>
    </div>

    <!-- ── Step 3: Configure ── -->
    <div v-if="currentStep === 3" class="space-y-6">
      <h2 class="text-lg font-semibold text-slate-900 dark:text-white">Configure deployment</h2>

      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">

        <!-- App + Namespace -->
        <div class="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              App name <span class="text-red-500">*</span>
            </label>
            <input
              v-model="form.appName"
              type="text"
              placeholder="my-app"
              class="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p class="mt-1 text-xs text-slate-400">Lowercase letters, numbers, hyphens</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Target namespace</label>
            <div class="flex gap-2">
              <button
                v-for="ns in NAMESPACES"
                :key="ns"
                @click="form.namespace = ns"
                :class="[
                  'flex-1 py-2 text-xs font-semibold rounded-lg border transition-colors',
                  form.namespace === ns
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-blue-400'
                ]"
              >{{ ns }}</button>
            </div>
          </div>
        </div>

        <!-- Image -->
        <div class="p-6 grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div class="sm:col-span-2">
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Image repository <span class="text-red-500">*</span>
            </label>
            <input
              v-model="form.imageRepository"
              type="text"
              placeholder="harbor.example.com/myapp"
              class="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p class="mt-1 text-xs text-slate-400">Full registry path without tag</p>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Image tag</label>
            <input
              v-model="form.imageTag"
              type="text"
              placeholder="latest"
              class="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <!-- Ingress -->
        <div class="p-6">
          <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Ingress host <span class="text-slate-400 font-normal">(optional)</span>
          </label>
          <input
            v-model="form.ingressHost"
            type="text"
            placeholder="myapp.example.com"
            class="w-full sm:w-1/2 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <p class="mt-1 text-xs text-slate-400">Leave empty to skip ingress creation. App port: {{ portHint }}</p>
        </div>

        <!-- Environment variables -->
        <div class="p-6 space-y-3">
          <div class="flex items-center justify-between">
            <label class="text-sm font-medium text-slate-700 dark:text-slate-300">Environment variables</label>
            <button
              @click="addEnvVar"
              class="flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
              </svg>
              Add variable
            </button>
          </div>

          <div v-if="form.envVars.length === 0" class="text-xs text-slate-400 dark:text-slate-500 italic">
            No environment variables configured.
          </div>

          <div v-for="(ev, i) in form.envVars" :key="i" class="flex gap-3 items-center">
            <input
              v-model="ev.key"
              type="text"
              placeholder="KEY"
              class="flex-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
            />
            <span class="text-slate-400">=</span>
            <input
              v-model="ev.value"
              type="text"
              placeholder="value"
              class="flex-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
            />
            <button @click="removeEnvVar(i)" class="p-1.5 text-slate-400 hover:text-red-500 transition-colors">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ── Step 4: Review & Deploy ── -->
    <div v-if="currentStep === 4" class="space-y-6">
      <h2 class="text-lg font-semibold text-slate-900 dark:text-white">Review & deploy</h2>

      <!-- Success state -->
      <div v-if="deployResult" class="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-6 text-center space-y-4">
        <div class="w-14 h-14 rounded-full bg-green-100 dark:bg-green-800/50 flex items-center justify-center mx-auto">
          <svg class="w-7 h-7 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        </div>
        <div>
          <h3 class="text-lg font-semibold text-green-800 dark:text-green-300">Deployment started!</h3>
          <p class="text-sm text-green-700 dark:text-green-400 mt-1">
            <span class="font-medium">{{ deployResult.app_name || form.appName }}</span>
            is being deployed to the <span class="font-medium">{{ deployResult.namespace || form.namespace }}</span> namespace.
          </p>
        </div>
        <div class="flex flex-col sm:flex-row gap-3 justify-center">
          <button @click="goToEnvironment" class="px-5 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors">
            View in {{ form.namespace }}
          </button>
          <button @click="router.push('/onboard')" @click.prevent="currentStep = 1; deployResult = null; sourceType = ''; analyzedRepo = null; form.appName = ''; selectedTemplateId = ''"
            class="px-5 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors">
            Onboard another
          </button>
        </div>
      </div>

      <!-- Summary (shown before deploy) -->
      <template v-else>
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
          <div class="px-6 py-4 grid grid-cols-2 gap-4 text-sm">
            <div class="col-span-2 font-semibold text-slate-900 dark:text-white text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">Source</div>
            <div>
              <span class="text-slate-500 dark:text-slate-400">Type</span>
              <div class="mt-0.5 font-medium text-slate-900 dark:text-white capitalize">{{ sourceType }}</div>
            </div>
            <div v-if="repoUrl">
              <span class="text-slate-500 dark:text-slate-400">Repository</span>
              <div class="mt-0.5 font-medium text-slate-900 dark:text-white truncate">{{ repoUrl }}</div>
            </div>
          </div>

          <div class="px-6 py-4 grid grid-cols-2 gap-4 text-sm">
            <div class="col-span-2 font-semibold text-slate-900 dark:text-white text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">Deployment</div>
            <div>
              <span class="text-slate-500 dark:text-slate-400">App name</span>
              <div class="mt-0.5 font-medium text-slate-900 dark:text-white font-mono">{{ form.appName }}</div>
            </div>
            <div>
              <span class="text-slate-500 dark:text-slate-400">Namespace</span>
              <div class="mt-0.5">
                <span class="px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">{{ form.namespace }}</span>
              </div>
            </div>
            <div>
              <span class="text-slate-500 dark:text-slate-400">Template</span>
              <div class="mt-0.5 font-medium text-slate-900 dark:text-white">{{ selectedTemplate?.name || selectedTemplateId }}</div>
            </div>
            <div v-if="form.ingressHost">
              <span class="text-slate-500 dark:text-slate-400">Ingress</span>
              <div class="mt-0.5 font-medium text-slate-900 dark:text-white">{{ form.ingressHost }}</div>
            </div>
          </div>

          <div class="px-6 py-4 grid grid-cols-2 gap-4 text-sm">
            <div class="col-span-2 font-semibold text-slate-900 dark:text-white text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">Container image</div>
            <div>
              <span class="text-slate-500 dark:text-slate-400">Repository</span>
              <div class="mt-0.5 font-mono text-sm text-slate-900 dark:text-white">{{ form.imageRepository }}</div>
            </div>
            <div>
              <span class="text-slate-500 dark:text-slate-400">Tag</span>
              <div class="mt-0.5 font-mono text-sm text-slate-900 dark:text-white">{{ form.imageTag || 'latest' }}</div>
            </div>
          </div>

          <div v-if="form.envVars.filter(e => e.key).length > 0" class="px-6 py-4 text-sm">
            <div class="text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500 font-semibold mb-3">Environment variables</div>
            <div class="space-y-1">
              <div v-for="ev in form.envVars.filter(e => e.key)" :key="ev.key" class="flex gap-2 font-mono text-xs">
                <span class="text-slate-500 dark:text-slate-400 min-w-0 truncate">{{ ev.key }}</span>
                <span class="text-slate-400">=</span>
                <span class="text-slate-700 dark:text-slate-300 min-w-0 truncate">{{ ev.value }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Deploy error -->
        <div v-if="deployError" class="flex items-start gap-2 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-sm text-red-700 dark:text-red-400">
          <svg class="w-5 h-5 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <div>
            <div class="font-medium">Deployment failed</div>
            <div class="mt-0.5">{{ deployError }}</div>
          </div>
        </div>
      </template>
    </div>

    <!-- ── Navigation buttons ── -->
    <div v-if="!deployResult" class="mt-8 flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-6">
      <button
        @click="back"
        :disabled="currentStep === 1"
        class="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
        </svg>
        Back
      </button>

      <button
        v-if="currentStep < 4"
        @click="next"
        :disabled="!canProceed"
        class="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors"
      >
        Continue
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
        </svg>
      </button>

      <button
        v-else
        @click="deploy"
        :disabled="deploying"
        class="flex items-center gap-2 px-6 py-2 text-sm font-semibold text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors shadow-sm"
      >
        <svg v-if="deploying" class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
        </svg>
        <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
        </svg>
        {{ deploying ? 'Deploying…' : 'Deploy' }}
      </button>
    </div>
  </div>
</template>
