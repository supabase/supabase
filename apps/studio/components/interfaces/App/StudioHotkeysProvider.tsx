import { HotkeysProvider } from '@tanstack/react-hotkeys'
import { LOCAL_STORAGE_KEYS } from 'common'
import type { PropsWithChildren } from 'react'

import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'
import { parseStoredCustomHotkeys } from '@/state/shortcuts/customHotkeys'

/**
 * Provides Studio's app hotkeys and the user's custom hotkeys, saved in
 * localStorage. A shortcut the user turns off in Account → Preferences is
 * saved as unbound (`null`).
 */
export function StudioHotkeysProvider({ children }: PropsWithChildren) {
  const [stored, setStored, { isSuccess }] = useLocalStorageQuery<unknown>(
    LOCAL_STORAGE_KEYS.SHORTCUT_STORAGE_KEY,
    {}
  )

  return (
    <HotkeysProvider
      appHotkeys={appHotkeys}
      // `undefined` keeps the defaults until localStorage has been read.
      customHotkeys={isSuccess ? parseStoredCustomHotkeys(stored) : undefined}
      onCustomHotkeysChange={setStored}
    >
      {children}
    </HotkeysProvider>
  )
}
