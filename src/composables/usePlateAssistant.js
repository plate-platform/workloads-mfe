// Public API for invoking the Plate Assistant from inside an MFE.
//
// MFEs run in cross-origin iframes — direct imports from the shell are
// not possible, so this composable wraps the standard postMessage
// protocol the shell is listening for. The protocol is documented in
// shell/src/assistant/protocol.js.
//
// Usage:
//   const assistant = usePlateAssistant()
//   assistant.open()                      // open the side panel
//   assistant.close()                     // close it
//   assistant.toggle()                    // toggle
//   assistant.ask('Why is this app down?', { autoSubmit: true })
//                                          // open + seed prompt + send

const TYPE = Object.freeze({
  OPEN:   'plate:assistant:panel:open',
  CLOSE:  'plate:assistant:panel:close',
  TOGGLE: 'plate:assistant:panel:toggle',
  ASK:    'plate:assistant:ask',
})

function postToShell(message) {
  if (window.parent === window) {
    console.warn('[plate-assistant] not embedded — postMessage skipped')
    return
  }
  try { window.parent.postMessage(message, '*') }
  catch (err) { console.error('[plate-assistant] postMessage failed', err) }
}

export function usePlateAssistant() {
  return {
    open:   () => postToShell({ type: TYPE.OPEN }),
    close:  () => postToShell({ type: TYPE.CLOSE }),
    toggle: () => postToShell({ type: TYPE.TOGGLE }),
    /**
     * Seed a prompt and open the panel.
     * @param {string} prompt
     * @param {{ autoSubmit?: boolean }} [opts]
     */
    ask: (prompt, opts = {}) => {
      if (typeof prompt !== 'string' || !prompt.trim()) return
      postToShell({ type: TYPE.OPEN, prompt, autoSubmit: !!opts.autoSubmit })
    },
  }
}
