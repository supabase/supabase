import { useHotkey } from '@tanstack/react-hotkeys'
import { useState } from 'react'
import { useSetCommandMenuOpen } from 'ui-patterns/CommandMenu'

import { ShortcutsReferenceSheet } from './ShortcutsReferenceSheet'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'

export function GlobalShortcuts() {
  const [referenceOpen, setReferenceOpen] = useState(false)
  const setCommandMenuOpen = useSetCommandMenuOpen()

  useHotkey(appHotkeys['shortcuts.open-reference'], () => {
    setCommandMenuOpen(false)
    setReferenceOpen(true)
  })

  return <ShortcutsReferenceSheet open={referenceOpen} onOpenChange={setReferenceOpen} />
}
