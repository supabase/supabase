import { useRouter as useTanStackRouter } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'

import { useLatest } from '@/hooks/misc/useLatest'
import { useConfirmOnClose } from '@/hooks/ui/useConfirmOnClose'

export const usePipelineNavigationGuard = (
  hasChanges: boolean,
  isNavigationLocked: () => boolean = () => false
) => {
  const router = useTanStackRouter({ warn: false })
  const canLeave = useRef(false)
  const pending = useRef<
    | {
        proceed: () => void
        cancel?: () => void
        leavesPage: boolean
      }
    | undefined
  >(undefined)
  const { confirmOnClose, modalProps } = useConfirmOnClose({
    checkIsDirty: () => hasChanges,
    onClose: () => {
      const action = pending.current
      pending.current = undefined
      if (!action) return
      canLeave.current = action.leavesPage
      action.proceed()
    },
  })
  const requestConfirmation = (action: NonNullable<typeof pending.current>) => {
    // Keep the first action while the confirmation is open.
    if (isNavigationLocked() || pending.current) {
      action.cancel?.()
      return
    }
    pending.current = action
    confirmOnClose()
  }

  const requestNavigation = (proceed: () => void, cancel?: () => void) =>
    requestConfirmation({ proceed, cancel, leavesPage: true })
  const latest = useLatest({ hasChanges, requestNavigation, isNavigationLocked })

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!latest.current.hasChanges || canLeave.current) return
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [latest])

  useEffect(() => {
    if (!router) return
    return router.history.block({
      enableBeforeUnload: false,
      blockerFn: ({ currentLocation, nextLocation }) => {
        if (latest.current.isNavigationLocked() && !canLeave.current) return true
        if (
          !latest.current.hasChanges ||
          canLeave.current ||
          currentLocation.pathname === nextLocation.pathname
        )
          return false
        return new Promise<boolean>((resolve) => {
          latest.current.requestNavigation(
            () => resolve(false),
            () => resolve(true)
          )
        })
      },
    })
  }, [router, latest])

  return {
    requestNavigation,
    requestDiscard: (proceed: () => void) => requestConfirmation({ proceed, leavesPage: false }),
    completeNavigation: (proceed: () => void) => {
      canLeave.current = true
      proceed()
    },
    modalProps: {
      ...modalProps,
      onCancel: () => {
        const action = pending.current
        pending.current = undefined
        action?.cancel?.()
        modalProps.onCancel()
      },
    },
  }
}
