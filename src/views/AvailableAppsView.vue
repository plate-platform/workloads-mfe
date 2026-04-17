<template>
  <div class="page-container">
    <div class="header-section">
      <h1>Available Apps</h1>
      <p class="subtitle">Container images built by Flows, ready to deploy</p>
      <button @click="fetchApps" class="btn-refresh" :disabled="loading">
        <span v-if="loading">⟳ Refreshing...</span>
        <span v-else>↻ Refresh</span>
      </button>
    </div>

    <div v-if="error" class="error-message">
      {{ error }}
    </div>

    <div v-if="loading && apps.length === 0" class="loading-state">
      <p>Loading available apps...</p>
    </div>

    <div v-else-if="apps.length === 0 && !loading" class="empty-state">
      <p>No apps available yet</p>
      <p class="hint">Import and build projects in Flows to see them here</p>
    </div>

    <div v-else class="apps-grid">
      <div v-for="app in apps" :key="app.id" class="app-card">
        <div class="card-header">
          <h3>{{ app.name }}</h3>
          <span :class="['status-badge', app.status.toLowerCase()]">
            {{ app.status }}
          </span>
        </div>

        <div class="card-body">
          <div class="info-row">
            <span class="label">Repository:</span>
            <span class="value">{{ app.repository_name }}</span>
          </div>
          <div class="info-row">
            <span class="label">Branch:</span>
            <span class="value">{{ app.branch }}</span>
          </div>
          <div class="info-row">
            <span class="label">Last Image:</span>
            <span class="value image-tag" :title="app.last_image">
              {{ truncateImage(app.last_image) }}
            </span>
          </div>
          <div class="info-row">
            <span class="label">Built:</span>
            <span class="value">{{ formatDate(app.last_built_at) }}</span>
          </div>
        </div>

        <div class="card-actions">
          <button @click="deployApp(app)" class="btn-primary" :disabled="app.status !== 'Ready'">
            Deploy to Environment
          </button>
          <button @click="viewDetails(app)" class="btn-secondary">
            View Build Details
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { workloadsApi } from '../services/workloadsApi'

export default {
  name: 'AvailableAppsView',
  setup() {
    const router = useRouter()
    const apps = ref([])
    const loading = ref(false)
    const error = ref(null)

    const fetchApps = async () => {
      loading.value = true
      error.value = null
      try {
        const response = await workloadsApi.listAvailableApps()
        apps.value = response.body || []
      } catch (err) {
        error.value = `Failed to fetch apps: ${err.message}`
        console.error('Error fetching available apps:', err)
      } finally {
        loading.value = false
      }
    }

    const deployApp = (app) => {
      // Navigate to deployment creation with pre-filled app data
      router.push({
        name: 'create-deployment',
        query: {
          image: app.last_image,
          name: app.name,
          source: 'flows'
        }
      })
    }

    const viewDetails = (app) => {
      // Navigate within shell app
      if (window.__PLATE_SHELL__) {
        window.postMessage({ type: 'plate:navigate', path: `/flows/builds/${app.build_id}` }, '*')
      } else {
        window.location.href = `http://localhost:3000/flows/builds/${app.build_id}`
      }
    }

    const truncateImage = (image) => {
      if (!image) return 'N/A'
      if (image.length <= 60) return image
      return image.substring(0, 57) + '...'
    }

    const formatDate = (dateString) => {
      if (!dateString) return 'Never'
      const date = new Date(dateString)
      const now = new Date()
      const diffMs = now - date
      const diffMins = Math.floor(diffMs / 60000)
      const diffHours = Math.floor(diffMs / 3600000)
      const diffDays = Math.floor(diffMs / 86400000)

      if (diffMins < 1) return 'Just now'
      if (diffMins < 60) return `${diffMins}m ago`
      if (diffHours < 24) return `${diffHours}h ago`
      if (diffDays < 7) return `${diffDays}d ago`
      return date.toLocaleDateString()
    }

    onMounted(() => {
      fetchApps()
    })

    return {
      apps,
      loading,
      error,
      fetchApps,
      deployApp,
      viewDetails,
      truncateImage,
      formatDate
    }
  }
}
</script>

<style scoped>
.available-apps-view {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.header-section h1 {
  margin: 0;
  font-size: 2rem;
  color: #1a202c;
}

.subtitle {
  color: #718096;
  margin: 0.5rem 0 0 0;
  flex-basis: 100%;
}

.btn-refresh {
  padding: 0.5rem 1rem;
  background: #4299e1;
  color: white;
  border: none;
  border-radius: 0.375rem;
  cursor: pointer;
  font-size: 0.875rem;
  transition: background 0.2s;
}

.btn-refresh:hover:not(:disabled) {
  background: #3182ce;
}

.btn-refresh:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error-message {
  background: #fed7d7;
  color: #c53030;
  padding: 1rem;
  border-radius: 0.375rem;
  margin-bottom: 1rem;
}

.loading-state, .empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: #718096;
}

.empty-state .hint {
  margin-top: 0.5rem;
  font-size: 0.875rem;
  color: #a0aec0;
}

.apps-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.app-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  padding: 1.5rem;
  transition: box-shadow 0.2s;
}

.app-card:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: start;
  margin-bottom: 1rem;
  gap: 0.5rem;
}

.card-header h3 {
  margin: 0;
  font-size: 1.25rem;
  color: #2d3748;
  word-break: break-word;
  flex: 1;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
}

.status-badge.ready {
  background: #c6f6d5;
  color: #22543d;
}

.status-badge.building {
  background: #bee3f8;
  color: #2c5282;
}

.status-badge.failed {
  background: #fed7d7;
  color: #742a2a;
}

.status-badge.pending {
  background: #feebc8;
  color: #7c2d12;
}

.card-body {
  margin-bottom: 1.5rem;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #f7fafc;
  gap: 1rem;
}

.info-row:last-child {
  border-bottom: none;
}

.info-row .label {
  font-weight: 600;
  color: #4a5568;
  flex-shrink: 0;
}

.info-row .value {
  color: #2d3748;
  text-align: right;
  word-break: break-word;
}

.info-row .image-tag {
  font-family: 'Monaco', 'Courier New', monospace;
  font-size: 0.75rem;
  background: #f7fafc;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
}

.card-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.btn-primary, .btn-secondary {
  flex: 1;
  padding: 0.625rem 1rem;
  border: none;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  min-width: 120px;
}

.btn-primary {
  background: #48bb78;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #38a169;
}

.btn-primary:disabled {
  background: #cbd5e0;
  cursor: not-allowed;
}

.btn-secondary {
  background: #edf2f7;
  color: #2d3748;
}

.btn-secondary:hover {
  background: #e2e8f0;
}
</style>
