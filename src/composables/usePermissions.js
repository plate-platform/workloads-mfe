// MFE Permission Composable - Workloads Service
// Reads permissions from the shell's window global or computes locally
import { ref, computed, onMounted, onUnmounted } from 'vue'

const userPermissions = ref(null)

// Check if a permission matches a pattern (supports wildcards)
function matchPermission(required, userPerm) {
  const reqParts = required.split(':')
  const userParts = userPerm.split(':')
  
  if (reqParts.length !== 3 || userParts.length !== 3) return false
  
  for (let i = 0; i < 3; i++) {
    // User permission can have wildcard
    if (userParts[i] !== '*' && userParts[i] !== reqParts[i]) {
      return false
    }
  }
  return true
}

// Check if user has a specific permission
function checkPermission(required, permissions = []) {
  for (const userPerm of permissions) {
    if (matchPermission(required, userPerm)) {
      return true
    }
  }
  return false
}

// Get current permissions from window global (always fresh)
function getCurrentPermissions() {
  return window.__PLATE_USER_PERMISSIONS__?.permissions || []
}

function getCurrentRoles() {
  return window.__PLATE_USER_PERMISSIONS__?.roles || []
}

export function usePermissions() {
  // Load permissions from local window global (set by main.js postMessage handler)
  function loadPermissions() {
    const localPerms = window.__PLATE_USER_PERMISSIONS__
    if (localPerms) {
      userPermissions.value = localPerms
      console.log('[Workloads Permissions] Loaded from window:', localPerms)
    } else {
      console.log('[Workloads Permissions] No permissions found yet')
    }
  }

  // Handle permission updates (dispatched from main.js when postMessage received)
  function handlePermissionsUpdated(event) {
    console.log('[Workloads Permissions] Received update event:', event.detail)
    userPermissions.value = event.detail
  }

  onMounted(() => {
    loadPermissions()
    // Listen for updates from main.js postMessage handler
    window.addEventListener('plate:permissions:updated', handlePermissionsUpdated)
  })

  onUnmounted(() => {
    window.removeEventListener('plate:permissions:updated', handlePermissionsUpdated)
  })

  // Check if user can perform an action (reactive)
  const can = (permission) => {
    const perms = userPermissions.value?.permissions || []
    return checkPermission(permission, perms)
  }

  // Check if user can perform any of the given actions
  const canAny = (...permissions) => {
    return permissions.some(p => can(p))
  }

  // Check if user has a specific role
  const hasRole = (role) => {
    const roles = userPermissions.value?.roles || []
    return roles.includes(role)
  }

  // Computed: is user an admin (plate or workloads)
  const isAdmin = computed(() => {
    const roles = userPermissions.value?.roles || getCurrentRoles()
    return roles.includes('plate:admin') || roles.includes('workloads:admin')
  })

  // Computed: is user an editor (plate, workloads, or higher)
  const isEditor = computed(() => {
    const roles = userPermissions.value?.roles || getCurrentRoles()
    return roles.includes('plate:admin') || roles.includes('plate:editor') || 
           roles.includes('workloads:admin') || roles.includes('workloads:editor')
  })

  // Computed: can user create applications
  const canCreateApplication = computed(() => {
    const perms = userPermissions.value?.permissions || getCurrentPermissions()
    const result = checkPermission('workloads:applications:create', perms)
    console.log('[Workloads] canCreateApplication:', result, 'perms:', perms)
    return result
  })

  // Computed: can user update applications
  const canUpdateApplication = computed(() => {
    const perms = userPermissions.value?.permissions || getCurrentPermissions()
    return checkPermission('workloads:applications:update', perms)
  })

  // Computed: can user delete applications
  const canDeleteApplication = computed(() => {
    const perms = userPermissions.value?.permissions || getCurrentPermissions()
    return checkPermission('workloads:applications:delete', perms)
  })

  // Computed: can user manage deployments
  const canManageDeployments = computed(() => {
    const perms = userPermissions.value?.permissions || getCurrentPermissions()
    return checkPermission('workloads:deployments:create', perms)
  })

  // Computed: can user manage environments
  const canManageEnvironments = computed(() => {
    const perms = userPermissions.value?.permissions || getCurrentPermissions()
    return checkPermission('workloads:environments:create', perms)
  })

  return {
    userPermissions,
    can,
    canAny,
    hasRole,
    isAdmin,
    isEditor,
    canCreateApplication,
    canUpdateApplication,
    canDeleteApplication,
    canManageDeployments,
    canManageEnvironments,
    loadPermissions
  }
}
