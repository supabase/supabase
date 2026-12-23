import type { Monaco } from '@monaco-editor/react'
import { useTheme } from 'next-themes'
import { useCallback, useEffect, useRef } from 'react'

import { useLatest } from '@/hooks/misc/useLatest'

export const getTheme = (theme: string) => {
  const isDarkMode = theme.includes('dark')
  // [TODO] Probably need better theming for light mode
  return {
    base: isDarkMode ? ('vs-dark' as const) : ('vs' as const), // can also be vs-dark or hc-black
    inherit: true, // can also be false to completely replace the builtin rules
    rules: [
      { token: '', background: isDarkMode ? '1f1f1f' : 'f0f0f0' },
      {
        token: '',
        background: isDarkMode ? '1f1f1f' : 'f0f0f0',
        foreground: isDarkMode ? 'd4d4d4' : '444444',
      },
      { token: 'string.sql', foreground: '24b47e' },
      { token: 'comment', foreground: '666666' },
      { token: 'predefined.sql', foreground: isDarkMode ? 'D4D4D4' : '444444' },
    ],
    colors: { 'editor.background': isDarkMode ? '#1f1f1f' : '#f0f0f0' },
  }
}

/**
 * Defines the shared `supabase` Monaco theme for the editors that use it. Monaco itself is only
 * downloaded once an editor mounts, so this must not run anywhere that renders without an editor.
 *
 * Pass the returned callback as the editor's `beforeMount`, so the theme exists before the first
 * editor is created and never flashes the default one. It is redefined when the app theme changes.
 */
export const useSupabaseMonacoTheme = () => {
  const { resolvedTheme } = useTheme()
  const latestTheme = useLatest(resolvedTheme)
  const monacoRef = useRef<Monaco | null>(null)

  // `@monaco-editor/react` keeps the first `beforeMount` it receives, so the callback has to be
  // stable and read the current theme when it runs, not the one from the render that created it.
  const defineTheme = useCallback(
    (monaco: Monaco) => {
      const theme = latestTheme.current
      if (theme) monaco.editor.defineTheme('supabase', getTheme(theme))
    },
    [latestTheme]
  )

  useEffect(() => {
    if (monacoRef.current) defineTheme(monacoRef.current)
  }, [defineTheme, resolvedTheme])

  return useCallback(
    (monaco: Monaco) => {
      monacoRef.current = monaco
      defineTheme(monaco)
    },
    [defineTheme]
  )
}
