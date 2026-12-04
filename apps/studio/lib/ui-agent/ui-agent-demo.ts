import { useSyncExternalStore } from 'react'

/**
 * Local-only switch for the UI agent demo, where the Assistant drives Studio's controls through
 * ui-sdk. Turn it on in the browser console with
 * `localStorage.setItem('supabase-ui-agent-demo', 'true')` and reload.
 */
const STORAGE_KEY = 'supabase-ui-agent-demo'

function readFlag(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange)
  return () => window.removeEventListener('storage', onChange)
}

export function isUiAgentDemoEnabled(): boolean {
  return typeof window !== 'undefined' && readFlag()
}

export function useIsUiAgentDemoEnabled(): boolean {
  return useSyncExternalStore(subscribe, readFlag, () => false)
}
