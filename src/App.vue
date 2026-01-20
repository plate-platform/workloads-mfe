<script setup>
import { ref } from 'vue'

const workloads = ref([
  { name: 'API Gateway', status: 'Running', pods: '3/3', cpu: '45%' },
  { name: 'Database Service', status: 'Running', pods: '2/2', cpu: '62%' },
  { name: 'Cache Layer', status: 'Running', pods: '4/4', cpu: '38%' },
  { name: 'Worker Queue', status: 'Running', pods: '5/5', cpu: '71%' },
])
</script>

<template>
  <div class="workloads-container">
    <div class="header">
      <h1>⚙️ Workloads - Application Management</h1>
      <p>Monitor and manage your application workloads</p>
    </div>
    
    <div class="workload-list">
      <div v-for="workload in workloads" :key="workload.name" class="workload-card">
        <div class="workload-header">
          <h3>{{ workload.name }}</h3>
          <span class="status-badge">{{ workload.status }}</span>
        </div>
        <div class="workload-stats">
          <div class="stat">
            <span class="label">Pods:</span>
            <span class="value">{{ workload.pods }}</span>
          </div>
          <div class="stat">
            <span class="label">CPU:</span>
            <span class="value">{{ workload.cpu }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.workloads-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  padding: 2rem;
  color: white;
}

.header {
  margin-bottom: 2rem;
}

.header h1 {
  font-size: 2.5rem;
  margin: 0 0 0.5rem 0;
}

.header p {
  font-size: 1.1rem;
  opacity: 0.9;
}

.workload-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.workload-card {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  padding: 1.5rem;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.workload-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.workload-header h3 {
  margin: 0;
  font-size: 1.3rem;
}

.status-badge {
  background: rgba(76, 175, 80, 0.9);
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
}

.workload-stats {
  display: flex;
  gap: 2rem;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.stat .label {
  font-size: 0.85rem;
  opacity: 0.8;
}

.stat .value {
  font-size: 1.1rem;
  font-weight: 600;
}
</style>
