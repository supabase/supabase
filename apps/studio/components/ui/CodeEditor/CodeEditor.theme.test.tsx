import type { Monaco } from '@monaco-editor/react'
import { act, renderHook, waitFor } from '@testing-library/react'
import { ThemeProvider, useTheme } from 'next-themes'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useSupabaseMonacoTheme } from './CodeEditor.theme'

const createMonaco = () => {
  const defineTheme = vi.fn()
  return { defineTheme, monaco: { editor: { defineTheme } } as unknown as Monaco }
}

const wrapper = ({ children }: { children: ReactNode }) => (
  <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
    {children}
  </ThemeProvider>
)

const renderThemeHook = () =>
  renderHook(() => ({ beforeMount: useSupabaseMonacoTheme(), theme: useTheme() }), { wrapper })

describe('useSupabaseMonacoTheme', () => {
  beforeEach(() => {
    // next-themes persists the chosen theme
    window.localStorage.clear()
  })

  it('defines the supabase theme for the current app theme before the editor mounts', async () => {
    const { defineTheme, monaco } = createMonaco()
    const { result } = renderThemeHook()
    await waitFor(() => expect(result.current.theme.resolvedTheme).toBe('dark'))

    result.current.beforeMount(monaco)

    expect(defineTheme).toHaveBeenCalledTimes(1)
    expect(defineTheme).toHaveBeenCalledWith(
      'supabase',
      expect.objectContaining({ base: 'vs-dark' })
    )
  })

  it('redefines the theme on an already mounted editor when the app theme changes', async () => {
    const { defineTheme, monaco } = createMonaco()
    const { result } = renderThemeHook()
    await waitFor(() => expect(result.current.theme.resolvedTheme).toBe('dark'))
    result.current.beforeMount(monaco)
    defineTheme.mockClear()

    act(() => result.current.theme.setTheme('light'))

    await waitFor(() =>
      expect(defineTheme).toHaveBeenCalledWith('supabase', expect.objectContaining({ base: 'vs' }))
    )
  })
})
