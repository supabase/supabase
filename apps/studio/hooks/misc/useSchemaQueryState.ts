import { useParams, useSearch } from '@tanstack/react-router'
import { LOCAL_STORAGE_KEYS, safeLocalStorage } from 'common'
import { useCallback, useEffect, useMemo } from 'react'

import { useUpdateSearch } from './useUpdateSearch'

export const useQuerySchemaState = () => {
  const ref = useParams({ from: '/project/$ref', select: (p) => p.ref })
  const updateSearch = useUpdateSearch()

  // Cache the original default schema per project ref so another tab writing to
  // localStorage cannot silently shift the fallback schema mid-session (e.g. saving a
  // table into the wrong schema).
  const defaultSchema = useMemo(
    () =>
      typeof window === 'undefined'
        ? 'public'
        : safeLocalStorage.getItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA(ref)) || 'public',
    [ref]
  )

  const urlSchema = useSearch({
    strict: false,
    select: (search) => search.schema || undefined,
  })

  const selectedSchema = urlSchema ?? defaultSchema

  const setSelectedSchema = useCallback(
    (nextSchema: string | null) => {
      if (typeof window === 'undefined') return
      // Preserve `clearOnDefault: false` parity: writing `'public'` writes `?schema=public`
      // explicitly instead of stripping it, using `replace: true`, `resetScroll: false`,
      // and `hash: true` via `useUpdateSearch`.
      void updateSearch({ schema: nextSchema ?? undefined })
    },
    [updateSearch]
  )

  useEffect(() => {
    if (ref.length > 0) {
      safeLocalStorage.setItem(LOCAL_STORAGE_KEYS.LAST_SELECTED_SCHEMA(ref), selectedSchema)
    }
  }, [selectedSchema, ref])

  return useMemo(() => ({ selectedSchema, setSelectedSchema }), [selectedSchema, setSelectedSchema])
}
