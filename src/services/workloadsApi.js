// Workloads API Service
// Handles all API calls to the workloads backend with authentication

class WorkloadsAPI {
  constructor() {
    this.config = window.__WORKLOADS_CONFIG__ || window.__PLATE_CONFIG__ || {}
    this.baseURL = this.config.WORKLOADS_API_URL || 'http://localhost:8088/api/v1'
  }

  // Get auth token from various sources
  getAuthToken() {
    // Try window.__PLATE_AUTH_TOKEN__ (set by shell)
    if (window.__PLATE_AUTH_TOKEN__) {
      return window.__PLATE_AUTH_TOKEN__
    }
    
    // Try localStorage (for standalone mode)
    const token = localStorage.getItem('plate_auth_token')
    if (token) {
      return token
    }
    
    // Try sessionStorage (OIDC user object)
    const oidcStorageKey = `oidc.user:${this.config.AUTH_AUTHORITY}:${this.config.AUTH_CLIENT_ID}`
    const oidcUser = sessionStorage.getItem(oidcStorageKey)
    if (oidcUser) {
      try {
        const user = JSON.parse(oidcUser)
        return user.access_token
      } catch (e) {
        console.error('Failed to parse OIDC user:', e)
      }
    }
    
    return null
  }

  // Make authenticated request
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`
    const token = this.getAuthToken()
    
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    }
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }
    
    try {
      const response = await fetch(url, {
        ...options,
        headers,
      })
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: response.statusText }))
        throw new Error(error.error || `Request failed: ${response.status}`)
      }
      
      return await response.json()
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error)
      throw error
    }
  }

  // ===== Dashboard =====
  async getDashboardStats() {
    return this.request('/dashboard/stats')
  }

  async getSystemHealth() {
    return this.request('/dashboard/health')
  }

  // ===== Projects =====
  async listProjects(environment = null) {
    const params = environment ? `?environment=${environment}` : ''
    return this.request(`/projects${params}`)
  }

  async getProject(id) {
    return this.request(`/projects/${id}`)
  }

  async createProject(projectData) {
    return this.request('/projects', {
      method: 'POST',
      body: JSON.stringify(projectData),
    })
  }

  async updateProject(id, projectData) {
    return this.request(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(projectData),
    })
  }

  async deleteProject(id) {
    return this.request(`/projects/${id}`, {
      method: 'DELETE',
    })
  }

  // ===== Deployments =====
  async listDeployments() {
    return this.request('/deployments')
  }

  async getDeployment(id) {
    return this.request(`/deployments/${id}`)
  }

  async createDeployment(deploymentData) {
    return this.request('/deployments', {
      method: 'POST',
      body: JSON.stringify(deploymentData),
    })
  }

  async deleteDeployment(id) {
    return this.request(`/deployments/${id}`, {
      method: 'DELETE',
    })
  }

  async getDeploymentLogs(id) {
    return this.request(`/deployments/${id}/logs`)
  }

  async deploy(projectId, environmentId, version) {
    return this.request('/deploy', {
      method: 'POST',
      body: JSON.stringify({
        project_id: projectId,
        environment_id: environmentId,
        version: version || 'latest',
      }),
    })
  }

  // ===== Environments =====
  async listEnvironments() {
    return this.request('/environments')
  }

  async getEnvironment(id) {
    return this.request(`/environments/${id}`)
  }

  async createEnvironment(environmentData) {
    return this.request('/environments', {
      method: 'POST',
      body: JSON.stringify(environmentData),
    })
  }

  async updateEnvironment(id, environmentData) {
    return this.request(`/environments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(environmentData),
    })
  }

  // ===== Applications =====
  async listApplications(filters = {}) {
    const params = new URLSearchParams()
    if (filters.environment) params.append('environment', filters.environment)
    if (filters.namespace) params.append('namespace', filters.namespace)
    const queryString = params.toString()
    return this.request(`/applications${queryString ? '?' + queryString : ''}`)
  }

  async getApplication(name, environment) {
    return this.request(`/applications/${name}?environment=${environment}`)
  }

  // ===== App Management (High-level) =====
  async getAppStatus(appName) {
    return this.request(`/apps/${appName}/status`)
  }

  async scaleApp(appName, environment, replicas) {
    return this.request(`/apps/${appName}/scale`, {
      method: 'POST',
      body: JSON.stringify({ environment, replicas }),
    })
  }

  async startApp(appName, environment) {
    return this.request(`/apps/${appName}/start`, {
      method: 'POST',
      body: JSON.stringify({ environment }),
    })
  }

  async stopApp(appName, environment) {
    return this.request(`/apps/${appName}/stop`, {
      method: 'POST',
      body: JSON.stringify({ environment }),
    })
  }

  async restartApp(appName, environment) {
    return this.request(`/apps/${appName}/restart`, {
      method: 'POST',
      body: JSON.stringify({ environment }),
    })
  }

  // ===== Deployment Management (Low-level K8s) =====
  async getDeploymentStatus(namespace, name) {
    return this.request(`/manage/${namespace}/${name}/status`)
  }

  async scaleDeployment(namespace, name, replicas) {
    return this.request(`/manage/${namespace}/${name}/scale`, {
      method: 'POST',
      body: JSON.stringify({ replicas }),
    })
  }

  async startDeployment(namespace, name) {
    return this.request(`/manage/${namespace}/${name}/start`, {
      method: 'POST',
    })
  }

  async stopDeployment(namespace, name) {
    return this.request(`/manage/${namespace}/${name}/stop`, {
      method: 'POST',
    })
  }

  async restartDeployment(namespace, name) {
    return this.request(`/manage/${namespace}/${name}/restart`, {
      method: 'POST',
    })
  }

  // ===== Platform Queries =====
  async listProjectsByPlatform(platformId) {
    return this.request(`/platforms/${platformId}/projects`)
  }

  async listDeploymentsByPlatform(platformId) {
    return this.request(`/platforms/${platformId}/deployments`)
  }

  async listEnvironmentsByPlatform(platformId) {
    return this.request(`/platforms/${platformId}/environments`)
  }

  async getPlatformSummary(platformId) {
    return this.request(`/platforms/${platformId}/summary`)
  }

  // ===== Namespace Queries =====
  async listProjectsByNamespace(namespace) {
    return this.request(`/namespaces/${namespace}/projects`)
  }

  // ===== Available Apps (from Flows) =====
  async listAvailableApps() {
    return this.request('/available-apps')
  }

  // ===== Templates =====
  async listTemplates() {
    return this.request('/templates')
  }

  async getTemplate(id) {
    return this.request(`/templates/${id}`)
  }

  // ===== Onboarding =====
  async importRepository(repositoryUrl, appName = '') {
    return this.request('/import/github', {
      method: 'POST',
      body: JSON.stringify({ repository_url: repositoryUrl, app_name: appName }),
    })
  }

  async onboardProject(data) {
    return this.request('/onboard', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async listOnboardedProjects(namespace = '') {
    const params = namespace ? `?namespace=${namespace}` : ''
    return this.request(`/onboarded${params}`)
  }

  async getOnboardedProject(namespace, name) {
    return this.request(`/onboarded/${namespace}/${name}`)
  }

  // ===== Registries =====
  async listRegistries() {
    return this.request('/registries')
  }

  async getRegistry(name) {
    return this.request(`/registries/${name}`)
  }

  async searchRegistryImages(name, query) {
    return this.request(`/registries/${name}/images?q=${query}`);
  }

  async createImageDeployment(deploymentData) {
    return this.request('/image-deployments', {
      method: 'POST',
      body: JSON.stringify(deploymentData),
    });
  }

  async createRegistry(registryData) {
    return this.request('/registries', {
      method: 'POST',
      body: JSON.stringify(registryData),
    })
  }

  async updateRegistry(name, registryData) {
    return this.request(`/registries/${name}`, {
      method: 'PUT',
      body: JSON.stringify(registryData),
    })
  }

  async deleteRegistry(name) {
    return this.request(`/registries/${name}`, {
      method: 'DELETE',
    })
  }
}

// Export singleton instance
export const workloadsApi = new WorkloadsAPI()
export default workloadsApi
