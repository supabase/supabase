import { useSearch } from '@tanstack/react-router'
import { LOCAL_STORAGE_KEYS } from 'common'
import { useCallback, useMemo } from 'react'

import {
  CONNECT_FRAMEWORK_KEYS,
  CONNECT_FRAMEWORK_VARIANT_KEYS,
  CONNECT_TABS,
  CONNECTION_STRING_METHODS,
  DATABASE_CONNECTION_TYPES,
  MCP_CLIENT_KEYS,
  WAREHOUSE_QUERY_ENGINES,
} from './Connect.constants'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { useLocalStorage } from '@/hooks/misc/useLocalStorage'

const { useQueryStates } = createQueryHooks()

const CONNECT_QUERY_KEYS = [
  'connectTab',
  'framework',
  'using',
  'method',
  'mcpClient',
  'warehouseQueryEngine',
] as const

const CONNECT_PARAM_KEYS = [...CONNECT_QUERY_KEYS, 'type'] as const

type ConnectParamKey = (typeof CONNECT_PARAM_KEYS)[number]
export type ConnectSheetPrefs = Partial<Record<ConnectParamKey, string>>
type ConnectParamUpdates = Partial<Record<ConnectParamKey, string | null | undefined>>

const DEFAULT_CONNECT_SHEET_PREFS: ConnectSheetPrefs = {}

function matchOption<T extends string>(
  options: readonly T[],
  value: string | null | undefined
): T | undefined {
  return options.find((option) => option === value)
}

/**
 * Owns the URL params + localStorage that drive the Connect sheet's initial
 * state. `setConnectParams` mirrors writes to both. `setQueryParams` writes
 * the URL only when hydrating from storage on open.
 */
export function useConnectSheetParams() {
  const type = useSearch({ strict: false, select: (s) => s.type })
  // Marketplace uses `type` for its own filter. Keep existing connection links working.
  const typeKey =
    type && !DATABASE_CONNECTION_TYPES.some(({ id }) => id === type) ? 'connectType' : 'type'
  const [query, setQuery] = useQueryStates([
    'showConnect',
    'connectType',
    ...(typeKey === 'type' ? CONNECT_PARAM_KEYS : CONNECT_QUERY_KEYS),
  ])
  const showConnect = query.showConnect === true
  const setShowConnect = useCallback(
    (open: boolean) => setQuery(open ? { showConnect: true } : null),
    [setQuery]
  )

  // Hydration treats null as a missing URL field and falls back to saved preferences.
  const params = useMemo(
    () => ({
      connectTab: query.connectTab ?? null,
      framework: query.framework ?? null,
      using: query.using ?? null,
      method: query.method ?? null,
      type: query[typeKey] ?? null,
      mcpClient: query.mcpClient ?? null,
      warehouseQueryEngine: query.warehouseQueryEngine ?? null,
    }),
    [query, typeKey]
  )

  const [storedPrefs, setStoredPrefs] = useLocalStorage<ConnectSheetPrefs>(
    LOCAL_STORAGE_KEYS.CONNECT_SHEET_PREFS,
    DEFAULT_CONNECT_SHEET_PREFS
  )

  const setQueryParams = useCallback(
    (updates: ConnectParamUpdates) => {
      const patch: Partial<typeof query> = {}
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
        patch[typeKey] = updates.type ?? undefined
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
      void setQuery(patch)
    },
    [setQuery, typeKey]
  )

  const setConnectParams = useCallback(
    (updates: ConnectParamUpdates) => {
      setQueryParams(updates)
      setStoredPrefs((prev) => {
        const next: ConnectSheetPrefs = { ...prev }
        for (const key of CONNECT_PARAM_KEYS) {
          // null/undefined in URL maps to undefined in storage so the preference is truly forgotten
          if (key in updates) next[key] = updates[key] ?? undefined
        }
        return next
      })
    },
    [setQueryParams, setStoredPrefs]
  )

  return useMemo(
    () => ({ showConnect, setShowConnect, params, storedPrefs, setConnectParams, setQueryParams }),
    [showConnect, setShowConnect, params, storedPrefs, setConnectParams, setQueryParams]
  )
}
