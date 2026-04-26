<!--
  Drop-in button to invoke the Plate Assistant with an optional seeded prompt.
  Use anywhere you'd want a "Ask AI about this" affordance.

  <AskAssistantButton prompt="Why is this app failing?" auto-submit />
  <AskAssistantButton>Ask the assistant</AskAssistantButton>
-->
<script setup>
import { SparklesIcon } from '@heroicons/vue/24/outline'
import { usePlateAssistant } from '../../composables/usePlateAssistant'

const props = defineProps({
  prompt:     { type: String,  default: '' },
  autoSubmit: { type: Boolean, default: false },
  variant:    { type: String,  default: 'subtle' }, // 'subtle' | 'primary' | 'icon'
})

const assistant = usePlateAssistant()

const onClick = () => {
  if (props.prompt) assistant.ask(props.prompt, { autoSubmit: props.autoSubmit })
  else assistant.open()
}
</script>

<template>
  <button
    type="button"
    @click="onClick"
    :class="[
      'inline-flex items-center gap-1.5 rounded-lg font-medium transition-all',
      variant === 'primary'
        ? 'px-3 py-1.5 text-sm text-white bg-gradient-to-br from-violet-500 to-indigo-600 hover:from-violet-600 hover:to-indigo-700 shadow-sm'
        : variant === 'icon'
        ? 'p-1.5 text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/10'
        : 'px-2.5 py-1 text-xs text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-500/10 hover:bg-violet-100 dark:hover:bg-violet-500/20 border border-violet-200/60 dark:border-violet-500/20',
    ]"
    :title="prompt ? `Ask the assistant: ${prompt}` : 'Open Plate Assistant (⌘J)'"
  >
    <SparklesIcon :class="variant === 'icon' ? 'w-4 h-4' : 'w-3.5 h-3.5'" />
    <span v-if="variant !== 'icon'">
      <slot>{{ prompt ? 'Ask AI' : 'Plate Assistant' }}</slot>
    </span>
  </button>
</template>
