import { LOCAL_STORAGE_KEYS, safeLocalStorage } from 'common'
import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type PropsWithChildren,
} from 'react'

import { createQueryHooks } from './createQueryHooks'
import { useProjectRef } from '@/hooks/misc/routeParams'

const { useQueryState } = createQueryHooks()

interface SchemaFallbackContextValue {
  projectRef: string
  fallbackSchema: string
}

const SchemaFallbackContext = createContext<SchemaFallbackContextValue | null>(null)

function readSavedSchema(ref: string): string {
  if (typeof window === 'undefined' || ref.length === 0) return 'public'
  return safeLocalStorage.getItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA(ref)) || 'public'
}

// Snapshot `LAST_SELECTED_SCHEMA` once per project ref across staggered mounts under
// the same layout shell (for example, `TableEditorTabs` mounting only after a table
// opens) so another browser tab's localStorage write cannot cause late mounts to diverge.
export const SchemaFallbackProvider = ({ children }: PropsWithChildren) => {
  const ref = useProjectRef()
  const value = useMemo<SchemaFallbackContextValue>(
    () => ({ projectRef: ref, fallbackSchema: readSavedSchema(ref) }),
    [ref]
  )

  return createElement(SchemaFallbackContext.Provider, { value }, children)
}

export const useQuerySchemaState = () => {
  const ref = useProjectRef()
  const sharedFallback = useContext(SchemaFallbackContext)

  const [urlSchema, setSchema] = useQueryState('schema')
  const hasMatchingProvider = sharedFallback?.projectRef === ref
  // Cache a local mount-time fallback per project ref when rendered outside a matching
  // `SchemaFallbackProvider` so another browser tab's later localStorage write cannot
  // shift this tab if `?schema=` is absent or dropped (e.g., via browser Back).
  const localFallbackSchema = useMemo(
    () => (hasMatchingProvider ? undefined : readSavedSchema(ref)),
    [hasMatchingProvider, ref]
  )
  const fallbackSchema = hasMatchingProvider
    ? sharedFallback.fallbackSchema
    : (localFallbackSchema ?? 'public')
  const selectedSchema = urlSchema || fallbackSchema

  const setSelectedSchema = useCallback(
    (nextSchema: string | null) => {
      if (typeof window !== 'undefined') void setSchema(nextSchema)
    },
    [setSchema]
  )

  useEffect(() => {
    if (ref.length > 0) {
      safeLocalStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA(ref), selectedSchema)
    }
  }, [selectedSchema, ref])

  return useMemo(() => ({ selectedSchema, setSelectedSchema }), [selectedSchema, setSelectedSchema])
}
