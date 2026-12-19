import { LOCAL_STORAGE_KEYS, safeLocalStorage } from 'common'
import { useCallback, useEffect, useMemo } from 'react'

import { createQueryHooks } from './createQueryHooks'
import { useProjectRef } from '@/hooks/misc/routeParams'

const { useQueryState } = createQueryHooks()

export const useQuerySchemaState = () => {
  const ref = useProjectRef()

  const [urlSchema, setSchema] = useQueryState('schema')
  // Only consult storage on entry or when the URL loses its schema. A write in
  // another browser tab must not change the target of an open editor.
  const selectedSchema = useMemo(() => {
    if (urlSchema) return urlSchema
    if (typeof window === 'undefined') return 'public'
    return safeLocalStorage.getItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA(ref)) || 'public'
  }, [ref, urlSchema])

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
