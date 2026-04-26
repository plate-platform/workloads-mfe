// Publish page context to the Plate Assistant.
//
// Each page that wants the assistant to "know" what the user is looking at
// calls useAssistantContext({...}) and updates the data ref as it changes.
// The composable forwards this to the parent shell via postMessage; the
// shell's assistant registry collects it and relays the active context
// to the chat iframe(s) so it lands in the next AI request.
//
// MFEs run in cross-origin iframes — this is the only sanctioned channel.

import { watch, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'

const MFE_NAME = 'workloads'
const SECRET_RE = /(token|secret|password|api[_-]?key|authorization|bearer)/i

function defaultRedact(value) {
  if (value == null) return value
  if (Array.isArray(value)) return value.map(defaultRedact)
  if (typeof value === 'object') {
    const out = {}
    for (const [k, v] of Object.entries(value)) {
      out[k] = SECRET_RE.test(k) ? '[redacted]' : defaultRedact(v)
    }
    return out
  }
  return value
}

function postToShell(message) {
  if (window.parent === window) return  // not embedded
  try { window.parent.postMessage(message, '*') } catch { /* parent gone */ }
}

/**
 * @param {object} opts
 * @param {string} opts.scope         - Logical area within the MFE, e.g. 'app-detail'
 * @param {() => string} [opts.entity]  - Reactive entity id (e.g. namespace/name)
 * @param {() => any}    [opts.data]    - Reactive snapshot of what's visible
 * @param {(v:any)=>any} [opts.redact]  - Optional redactor; defaults to a basic one
 */
export function useAssistantContext({ scope, entity, data, redact }) {
  const route = useRoute()
  const redactor = redact ?? defaultRedact

  const publish = () => {
    const entityVal = typeof entity === 'function' ? entity() : entity
    const dataVal   = typeof data   === 'function' ? data()   : data
    postToShell({
      type:   'plate:assistant:context:publish',
      mfe:    MFE_NAME,
      scope,
      entity: entityVal ?? null,
      data:   redactor(dataVal ?? null),
      route:  route.fullPath,
    })
  }

  const clear = () => {
    const entityVal = typeof entity === 'function' ? entity() : entity
    postToShell({
      type:   'plate:assistant:context:clear',
      mfe:    MFE_NAME,
      scope,
      entity: entityVal ?? null,
    })
  }

  onMounted(publish)
  onUnmounted(clear)

  // Republish on any reactive change to entity/data/route.
  if (typeof entity === 'function') watch(entity, publish)
  if (typeof data   === 'function') watch(data,   publish, { deep: true })
  watch(() => route.fullPath, publish)

  return { publish, clear }
}
