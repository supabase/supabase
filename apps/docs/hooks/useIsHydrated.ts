import { useSyncExternalStore } from 'react'

const subscribeToNothing = () => () => {}

// false in the server html and the hydration render, true later, also on a mount after hydration
export const useIsHydrated = (): boolean =>
  useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false
  )
