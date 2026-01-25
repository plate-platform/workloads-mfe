<template>
  <Badge :variant="statusVariant">
    <span v-if="showDot" :class="dotClasses" class="mr-1.5 h-1.5 w-1.5 rounded-full" />
    {{ displayStatus }}
  </Badge>
</template>

<script setup>
import { computed } from 'vue'
import Badge from './Badge.vue'

const props = defineProps({
  status: {
    type: String,
    required: true
  },
  showDot: {
    type: Boolean,
    default: true
  }
})

const statusMap = {
  healthy: { variant: 'success', label: 'Healthy' },
  active: { variant: 'success', label: 'Active' },
  running: { variant: 'success', label: 'Running' },
  completed: { variant: 'success', label: 'Completed' },
  ready: { variant: 'success', label: 'Ready' },
  synced: { variant: 'success', label: 'Synced' },
  pending: { variant: 'warning', label: 'Pending' },
  syncing: { variant: 'warning', label: 'Syncing' },
  provisioning: { variant: 'warning', label: 'Provisioning' },
  in_progress: { variant: 'warning', label: 'In Progress' },
  creating: { variant: 'warning', label: 'Creating' },
  failed: { variant: 'danger', label: 'Failed' },
  error: { variant: 'danger', label: 'Error' },
  deleting: { variant: 'danger', label: 'Deleting' },
  unknown: { variant: 'default', label: 'Unknown' }
}

const statusVariant = computed(() => {
  return statusMap[props.status?.toLowerCase()]?.variant || 'default'
})

const displayStatus = computed(() => {
  return statusMap[props.status?.toLowerCase()]?.label || props.status
})

const dotClasses = computed(() => {
  const colors = {
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-red-500',
    default: 'bg-slate-500',
    info: 'bg-sky-500',
    primary: 'bg-indigo-500'
  }
  return colors[statusVariant.value] || colors.default
})
</script>
