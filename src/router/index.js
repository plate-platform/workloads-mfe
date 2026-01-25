import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/dashboard',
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
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Update document title on route change
router.afterEach((to) => {
  document.title = to.meta.title 
    ? `${to.meta.title} - Workloads` 
    : 'Workloads Management'
})

export default router
