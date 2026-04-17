<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { Chat } from '@ai-sdk/vue'
import {
  SparklesIcon,
  PaperAirplaneIcon,
  UserIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  CpuChipIcon,
} from '@heroicons/vue/24/outline'

const config = window.__PLATE_CONFIG__ || {}
const AI_CHAT_API = config.AI_CHAT_API_URL || 'http://localhost:3010'

const messagesContainer = ref(null)
const inputText = ref('')

// ─── Chat instance (Vue-reactive via @ai-sdk/vue Chat class) ───────────────
const chat = new Chat({ api: `${AI_CHAT_API}/api/chat` })

const isLoading = computed(() => chat.status === 'submitted' || chat.status === 'streaming')

const suggestions = [
  'List all environments',
  'Show apps in dev namespace',
  'What onboarded projects exist?',
  'Show platform health',
  'List available Helm templates',
]

const sendMessage = (text) => {
  const msg = (text || inputText.value).trim()
  if (!msg || isLoading.value) return
  inputText.value = ''
  chat.sendMessage({ text: msg })
}

const handleKey = (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    sendMessage()
  }
}

const scrollToBottom = async () => {
  await nextTick()
  if (messagesContainer.value)
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
}

watch(() => chat.messages, scrollToBottom, { deep: true })

const formatTime = (date) =>
  new Date(date ?? Date.now()).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

// ─── Tool result helpers ────────────────────────────────────────────────────
const parseResult = (result) => {
  try {
    return typeof result === 'string' ? JSON.parse(result) : result
  } catch {
    return result
  }
}

const statusDot = (s) => {
  if (!s) return 'bg-slate-400'
  const v = String(s).toLowerCase()
  if (['active', 'running', 'healthy', 'true'].includes(v)) return 'bg-emerald-500'
  if (['inactive', 'stopped', 'false'].includes(v)) return 'bg-slate-400'
  if (['building', 'pending', 'submitted', 'streaming'].includes(v)) return 'bg-amber-400'
  if (['error', 'failed'].includes(v)) return 'bg-red-400'
  return 'bg-slate-400'
}

const statusText = (s) => {
  if (!s) return 'text-slate-400'
  const v = String(s).toLowerCase()
  if (['active', 'running', 'healthy', 'true'].includes(v)) return 'text-emerald-500'
  if (['inactive', 'stopped', 'false'].includes(v)) return 'text-slate-400'
  if (['building', 'pending'].includes(v)) return 'text-amber-400'
  if (['error', 'failed'].includes(v)) return 'text-red-400'
  return 'text-slate-600 dark:text-slate-300'
}

// Get printable text from a message (handles string or part array)
const messageText = (msg) => {
  if (typeof msg.content === 'string') return msg.content
  return (msg.content || []).filter(p => p.type === 'text').map(p => p.text).join('')
}
</script>

<template>
  <div class="flex flex-col h-full bg-slate-50 dark:bg-slate-950">

    <!-- Header -->
    <div class="flex items-center gap-3 px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex-shrink-0">
      <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center shadow-sm">
        <SparklesIcon class="w-5 h-5 text-white" />
      </div>
      <div>
        <h1 class="text-base font-semibold text-slate-900 dark:text-white">Platform AI</h1>
        <p class="text-xs text-slate-500 dark:text-slate-400">Powered by Claude · Live Kubernetes data</p>
      </div>
      <div class="ml-auto flex items-center gap-2">
        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          Live
        </span>
        <button
          v-if="chat.messages.length > 0"
          @click="chat.messages = []"
          class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Clear chat"
        >
          <ArrowPathIcon class="w-4 h-4" />
        </button>
      </div>
    </div>

    <!-- Messages -->
    <div ref="messagesContainer" class="flex-1 overflow-y-auto px-4 py-4 space-y-5">

      <!-- Empty state -->
      <div v-if="chat.messages.length === 0" class="flex flex-col items-center justify-center h-full text-center py-16">
        <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center mb-4 shadow-lg">
          <SparklesIcon class="w-8 h-8 text-white" />
        </div>
        <h2 class="text-xl font-semibold text-slate-900 dark:text-white mb-2">Ask anything about your platform</h2>
        <p class="text-sm text-slate-500 dark:text-slate-400 mb-8 max-w-sm">
          I can list environments, show app statuses, scale workloads, and onboard new projects — all from this chat.
        </p>
        <div class="grid grid-cols-1 gap-2 w-full max-w-sm">
          <button
            v-for="s in suggestions"
            :key="s"
            @click="sendMessage(s)"
            class="px-4 py-2.5 text-sm text-left rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-violet-400 dark:hover:border-violet-500 hover:bg-violet-50 dark:hover:bg-violet-500/10 transition-all"
          >
            {{ s }}
          </button>
        </div>
      </div>

      <!-- Chat messages -->
      <template v-for="msg in chat.messages" :key="msg.id">

        <!-- User -->
        <div v-if="msg.role === 'user'" class="flex justify-end">
          <div class="flex items-end gap-2 max-w-[80%]">
            <div class="px-4 py-2.5 rounded-2xl rounded-br-sm bg-gradient-to-br from-violet-500 to-blue-600 text-white text-sm leading-relaxed shadow-sm">
              {{ messageText(msg) }}
            </div>
            <div class="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center flex-shrink-0">
              <UserIcon class="w-4 h-4 text-slate-500 dark:text-slate-300" />
            </div>
          </div>
        </div>

        <!-- Assistant -->
        <div v-else-if="msg.role === 'assistant'" class="flex items-start gap-2">
          <div class="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
            <SparklesIcon class="w-4 h-4 text-white" />
          </div>

          <div class="flex-1 space-y-3 max-w-[90%]">
            <template v-for="(part, pi) in (msg.parts || [])" :key="pi">

              <!-- Text part -->
              <div
                v-if="part.type === 'text' && part.text"
                class="px-4 py-3 rounded-2xl rounded-tl-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-200 leading-relaxed shadow-sm whitespace-pre-wrap"
              >{{ part.text }}</div>

              <!-- Tool in-progress -->
              <div
                v-else-if="part.type === 'tool-invocation' && part.toolInvocation?.state === 'call'"
                class="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/30 text-xs text-violet-700 dark:text-violet-300"
              >
                <CpuChipIcon class="w-4 h-4 animate-pulse flex-shrink-0" />
                <span>Calling <code class="font-mono font-semibold">{{ part.toolInvocation.toolName }}</code>…</span>
              </div>

              <!-- Tool result -->
              <div
                v-else-if="part.type === 'tool-invocation' && part.toolInvocation?.state === 'result'"
                class="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm"
              >
                <!-- Result header -->
                <div class="flex items-center gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-800 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                  <CheckCircleIcon class="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                  <code class="font-mono">{{ part.toolInvocation.toolName }}</code>
                </div>

                <!-- Array → table -->
                <template v-if="Array.isArray(parseResult(part.toolInvocation.result)) && parseResult(part.toolInvocation.result).length > 0">
                  <div class="overflow-x-auto">
                    <table class="w-full text-xs">
                      <thead>
                        <tr class="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                          <th
                            v-for="col in Object.keys(parseResult(part.toolInvocation.result)[0]).slice(0, 5)"
                            :key="col"
                            class="px-3 py-2 text-left font-medium"
                          >{{ col }}</th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                        <tr
                          v-for="(row, ri) in parseResult(part.toolInvocation.result)"
                          :key="ri"
                          class="bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                        >
                          <td
                            v-for="col in Object.keys(row).slice(0, 5)"
                            :key="col"
                            class="px-3 py-2 text-slate-700 dark:text-slate-300"
                          >
                            <span v-if="col === 'status' || col === 'health' || col === 'phase'" class="inline-flex items-center gap-1">
                              <span class="w-1.5 h-1.5 rounded-full" :class="statusDot(row[col])"></span>
                              <span :class="statusText(row[col])">{{ row[col] }}</span>
                            </span>
                            <span v-else-if="Array.isArray(row[col])" class="flex flex-wrap gap-1">
                              <span
                                v-for="v in row[col]"
                                :key="v"
                                class="px-1.5 py-0.5 rounded-md bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-medium"
                              >{{ v }}</span>
                            </span>
                            <span v-else class="font-mono">{{ row[col] ?? '—' }}</span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </template>

                <!-- Empty array -->
                <template v-else-if="Array.isArray(parseResult(part.toolInvocation.result)) && parseResult(part.toolInvocation.result).length === 0">
                  <div class="px-4 py-6 text-center text-xs text-slate-400 dark:text-slate-500">No results</div>
                </template>

                <!-- Object → key/value grid -->
                <template v-else-if="parseResult(part.toolInvocation.result) && typeof parseResult(part.toolInvocation.result) === 'object'">
                  <div class="p-3 grid grid-cols-2 gap-2">
                    <div
                      v-for="(val, key) in parseResult(part.toolInvocation.result)"
                      :key="key"
                      class="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800"
                    >
                      <div class="text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500 mb-0.5">{{ key }}</div>
                      <div class="text-xs font-medium truncate" :class="(key === 'status' || key === 'health') ? statusText(String(val)) : 'text-slate-800 dark:text-slate-200'">
                        {{ val ?? '—' }}
                      </div>
                    </div>
                  </div>
                </template>

                <!-- Fallback JSON -->
                <template v-else>
                  <pre class="px-3 py-2 text-[11px] text-slate-600 dark:text-slate-400 overflow-auto max-h-48">{{ JSON.stringify(parseResult(part.toolInvocation.result), null, 2) }}</pre>
                </template>
              </div>

            </template>

            <!-- Fallback for messages without parts -->
            <div
              v-if="!msg.parts || msg.parts.length === 0"
              class="px-4 py-3 rounded-2xl rounded-tl-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-200 leading-relaxed shadow-sm whitespace-pre-wrap"
            >{{ messageText(msg) }}</div>

          </div>
        </div>

      </template>

      <!-- Streaming indicator -->
      <div v-if="isLoading" class="flex items-start gap-2">
        <div class="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center flex-shrink-0">
          <SparklesIcon class="w-4 h-4 text-white" />
        </div>
        <div class="px-4 py-3 rounded-2xl rounded-tl-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex gap-1 items-center">
          <div class="w-2 h-2 bg-violet-400 rounded-full animate-bounce" style="animation-delay:0ms"></div>
          <div class="w-2 h-2 bg-violet-400 rounded-full animate-bounce" style="animation-delay:150ms"></div>
          <div class="w-2 h-2 bg-violet-400 rounded-full animate-bounce" style="animation-delay:300ms"></div>
        </div>
      </div>

      <!-- Error -->
      <div v-if="chat.error" class="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-sm text-red-700 dark:text-red-300">
        <ExclamationCircleIcon class="w-4 h-4 flex-shrink-0" />
        {{ chat.error.message }}
      </div>

    </div>

    <!-- Input bar -->
    <div class="flex-shrink-0 px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div class="flex items-end gap-2">
        <textarea
          v-model="inputText"
          rows="1"
          placeholder="Ask about your workloads, environments, or deployments…"
          class="flex-1 resize-none px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 dark:focus:ring-violet-400 focus:border-transparent transition-all"
          :disabled="isLoading"
          @keydown="handleKey"
        />
        <button
          @click="sendMessage()"
          :disabled="!inputText.trim() || isLoading"
          class="px-3 py-2.5 rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 text-white hover:from-violet-600 hover:to-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
        >
          <PaperAirplaneIcon class="w-4 h-4" />
        </button>
      </div>
      <p class="text-center text-[11px] text-slate-400 dark:text-slate-600 mt-2">
        Claude · Actions directly affect your Kubernetes cluster
      </p>
    </div>

  </div>
</template>
