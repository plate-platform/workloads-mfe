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
    meta: { title: 'Dashboard' }
  },
  {
    path: '/projects',
    name: 'Projects',
    component: () => import('../views/ProjectsView.vue'),
    meta: { title: 'Projects' }
  },
  {
    path: '/deployments',
    name: 'Deployments',
    component: () => import('../views/DeploymentsView.vue'),
    meta: { title: 'Deployments' }
  },
  {
    path: '/environments',
    name: 'Environments',
    component: () => import('../views/EnvironmentsView.vue'),
    meta: { title: 'Environments' }
  },
  {
    path: '/apps/:name',
    name: 'AppManagement',
    component: () => import('../views/AppManagementView.vue'),
    meta: { title: 'App Management' }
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
