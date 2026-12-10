import { useSearch } from '@tanstack/react-router'
import { LOCAL_STORAGE_KEYS } from 'common'
import { useCallback, useMemo } from 'react'

import {
  CONNECT_FRAMEWORK_KEYS,
  CONNECT_FRAMEWORK_VARIANT_KEYS,
  CONNECT_TABS,
  CONNECTION_STRING_METHODS,
  MCP_CLIENT_KEYS,
  WAREHOUSE_QUERY_ENGINES,
} from './Connect.constants'
import { useLocalStorage } from '@/hooks/misc/useLocalStorage'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'

export type ConnectSheetPrefs = {
  connectTab?: string
  framework?: string
  using?: string
  method?: string
  type?: string
  mcpClient?: string
  warehouseQueryEngine?: string
}

const DEFAULT_CONNECT_SHEET_PREFS: ConnectSheetPrefs = {}

type ConnectParamKey = keyof ConnectSheetPrefs
type ConnectParamUpdates = Partial<Record<ConnectParamKey, string | null | undefined>>

type ConnectSearchPatch = {
  connectTab?: (typeof CONNECT_TABS)[number]
  framework?: (typeof CONNECT_FRAMEWORK_KEYS)[number]
  using?: (typeof CONNECT_FRAMEWORK_VARIANT_KEYS)[number]
  method?: (typeof CONNECTION_STRING_METHODS)[number]
  type?: string
  mcpClient?: (typeof MCP_CLIENT_KEYS)[number]
  warehouseQueryEngine?: (typeof WAREHOUSE_QUERY_ENGINES)[number]
}

function matchOption<T extends string>(
  options: readonly T[],
  value: string | null | undefined
): T | undefined {
  return options.find((option) => option === value)
}

/**
 * Owns the URL params + localStorage that drive the Connect sheet's initial
 * state. `setConnectParams` mirrors writes to both. `setQueryParams` writes
 * the URL only — used to clear URL on close and to hydrate URL from storage
 * on open (where storage is already the source of truth).
 */
export function useConnectSheetParams() {
  const params = useSearch({
    strict: false,
    structuralSharing: true,
    select: (s) => ({
      connectTab: s.connectTab ?? null,
      framework: s.framework ?? null,
      using: s.using ?? null,
      method: s.method ?? null,
      type: s.type ?? null,
      mcpClient: s.mcpClient ?? null,
      warehouseQueryEngine: s.warehouseQueryEngine ?? null,
    }),
  })
  const updateSearch = useUpdateSearch('/project/$ref')

  const [storedPrefs, setStoredPrefs] = useLocalStorage<ConnectSheetPrefs>(
    LOCAL_STORAGE_KEYS.CONNECT_SHEET_PREFS,
    DEFAULT_CONNECT_SHEET_PREFS
  )

  const setQueryParams = useCallback(
    (updates: ConnectParamUpdates) => {
      const patch: ConnectSearchPatch = {}
      if ('connectTab' in updates) {
        patch.connectTab = matchOption(CONNECT_TABS, updates.connectTab)
      }
      if ('framework' in updates) {
        patch.framework = matchOption(CONNECT_FRAMEWORK_KEYS, updates.framework)
      }
      if ('using' in updates) {
        patch.using = matchOption(CONNECT_FRAMEWORK_VARIANT_KEYS, updates.using)
      }
      if ('method' in updates) {
        patch.method = matchOption(CONNECTION_STRING_METHODS, updates.method)
      }
      if ('type' in updates) {
        patch.type = updates.type ?? undefined
      }
      if ('mcpClient' in updates) {
        patch.mcpClient = matchOption(MCP_CLIENT_KEYS, updates.mcpClient)
      }
      if ('warehouseQueryEngine' in updates) {
        patch.warehouseQueryEngine = matchOption(
          WAREHOUSE_QUERY_ENGINES,
          updates.warehouseQueryEngine
        )
      }
      void updateSearch(patch)
    },
    [updateSearch]
  )

  const setConnectParams = useCallback(
    (updates: ConnectParamUpdates) => {
      setQueryParams(updates)
      setStoredPrefs((prev) => {
        const next: ConnectSheetPrefs = { ...prev }
        for (const key of Object.keys(updates) as ConnectParamKey[]) {
          // null/undefined in URL maps to undefined in storage so the preference is truly forgotten
          next[key] = updates[key] ?? undefined
        }
        return next
      })
    },
    [setQueryParams, setStoredPrefs]
  )

  return useMemo(
    () => ({ params, storedPrefs, setConnectParams, setQueryParams }),
    [params, storedPrefs, setConnectParams, setQueryParams]
  )
}
