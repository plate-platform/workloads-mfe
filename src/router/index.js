import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/environments'
  },
  {
    path: '/environments',
    name: 'Dashboard',
    component: () => import('../views/DashboardView.vue'),
    meta: { title: 'Environments' }
  },
  {
    path: '/environments/:name',
    name: 'EnvironmentDetail',
    component: () => import('../views/EnvironmentDetailView.vue'),
    meta: { title: 'Environment' }
  },
  {
    path: '/environments/:env/apps/:name',
    name: 'AppDetail',
    component: () => import('../views/AppDetailView.vue'),
    meta: { title: 'Application' }
  },
  {
    path: '/apps',
    name: 'AvailableApps',
    component: () => import('../views/AvailableAppsView.vue'),
    meta: { title: 'Available Apps' }
  },
  {
    path: '/import_app',
    name: 'ImportApp',
    component: () => import('../views/ImportAppView.vue'),
    meta: { title: 'Import Application' }
  },
  {
    path: '/registries',
    name: 'Registries',
    component: () => import('../views/RegistriesView.vue'),
    meta: { title: 'Container Registries' }
  },
  {
    path: '/onboard',
    name: 'Onboard',
    component: () => import('../views/OnboardView.vue'),
    meta: { title: 'Onboard Project' }
  },
  {
    path: '/ai',
    name: 'AIChat',
    component: () => import('../views/AIChatView.vue'),
    meta: { title: 'Platform AI' }
  }
]

// Detect if running inside shell (embedded mode)
// When embedded, shell mounts at /workloads, so we need base path
const isEmbedded = window.self !== window.top || window.__PLATE_SHELL__ === true
const base = isEmbedded ? '/workloads' : '/'

console.log('[Workloads Router] Configuration:', { isEmbedded, base })

const router = createRouter({
  history: createWebHistory(base),
  routes
})

// Debug routing
router.beforeEach((to, from) => {
  console.log('[Workloads Router] Navigating:', { from: from.fullPath, to: to.fullPath, base })
  return true
})

// Update document title on route change
router.afterEach((to) => {
  console.log('[Workloads Router] Route changed to:', to.fullPath)
  document.title = to.meta.title 
    ? `${to.meta.title} - Workloads` 
    : 'Workloads Management'
  
  // When embedded in shell, notify parent of route changes so browser URL updates
  if (isEmbedded && window.parent !== window) {
    const fullPath = base + to.fullPath
    console.log('[Workloads Router] Notifying parent of route change:', fullPath)
    window.parent.postMessage({
      type: 'plate:mfe:route-change',
      mfe: 'workloads',
      path: fullPath
    }, '*')
  }
})

export default router
