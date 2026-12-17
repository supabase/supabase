import { useQuery } from '@tanstack/react-query'
import { LOCAL_STORAGE_KEYS } from 'common'
import { useEffect } from 'react'
import { toast } from 'sonner'
import { Button, StatusIcon } from 'ui'

import { COLLATION_SECTION_ID } from '@/components/interfaces/Database/Collation/Collation.constants'
import { hasCollationIssues } from '@/components/interfaces/Database/Collation/Collation.utils'
import { useIsCollationUpgradeUxEnabled } from '@/components/interfaces/Database/Collation/useIsCollationUpgradeUxEnabled'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { dbIntegrityQueryOptions } from '@/data/database/db-integrity-query'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { IS_PLATFORM, PROJECT_STATUS } from '@/lib/constants'
import { useTrack } from '@/lib/telemetry/track'

const COLLATION_CHECK_TOAST_ID = 'collation-check-toast'

// Outlives the layout that shows the toast, which remounts when the user moves between sections
let toastProjectRef: string | undefined
let mountedLayoutCount = 0

const dismissCollationCheckToast = () => {
  toast.dismiss(COLLATION_CHECK_TOAST_ID)
  toastProjectRef = undefined
}

const getCollationSectionHref = (ref: string) =>
  `/project/${encodeURIComponent(ref)}/settings/general#${COLLATION_SECTION_ID}`

/**
 * A dismissal holds until a newer check finishes. A check with no end time cannot be told apart
 * from the one that was dismissed, so any stored dismissal covers it.
 */
function isCollationToastDismissed({
  endedAt,
  dismissedAt,
}: {
  endedAt: string | null | undefined
  dismissedAt: string | null
}): boolean {
  if (dismissedAt === null) return false
  if (!endedAt) return true

  const ended = Date.parse(endedAt)
  const dismissed = Date.parse(dismissedAt)
  if (Number.isNaN(ended) || Number.isNaN(dismissed)) return true
  return ended <= dismissed
}

const CollationCheckToast = ({
  id,
  projectRef,
  onDismiss,
}: {
  id: string | number
  projectRef: string
  onDismiss: () => void
}) => {
  const track = useTrack()

  const handleDismiss = () => {
    track('collation_check_toast_dismiss_button_clicked')
    onDismiss()
    toast.dismiss(id)
  }

  // Opening the section counts as seeing the result, so the toast stays gone until a newer check
  const handlePrimaryAction = () => {
    track('collation_check_toast_action_clicked')
    onDismiss()
    toast.dismiss(id)
  }

  return (
    <div className="flex gap-3 flex-col w-full">
      <div className="flex gap-3 flex-row">
        <StatusIcon variant="warning" className="mt-0.5" />
        <div className="flex w-full justify-between flex-col text-sm">
          <p className="text-foreground">Some indexes need to be rebuilt</p>
          <p className="text-foreground-light">
            Your Postgres upgrade changed your database's collation. Rebuild the affected indexes so
            queries on text columns return correct results.
          </p>
        </div>
      </div>

      <div className="flex gap-3 justify-end">
        <Button variant="text" onClick={handleDismiss}>
          Dismiss
        </Button>
        <Button asChild variant="primary">
          <DynamicLink href={getCollationSectionHref(projectRef)} onClick={handlePrimaryAction}>
            View issues
          </DynamicLink>
        </Button>
      </div>
    </div>
  )
}

/** Shows a toast once per project load when the collation check found indexes to rebuild. */
export function useCollationCheckToast() {
  const track = useTrack()
  const isFlagEnabled = useIsCollationUpgradeUxEnabled()
  const { data: project } = useSelectedProjectQuery()
  const projectRef = project?.ref

  const isEnabled =
    IS_PLATFORM && isFlagEnabled && project?.status === PROJECT_STATUS.ACTIVE_HEALTHY

  const [dismissedAt, setDismissedAt, { isSuccess: isDismissalLoaded }] = useLocalStorageQuery<
    string | null
  >(LOCAL_STORAGE_KEYS.COLLATION_CHECK_TOAST_DISMISSED_AT(projectRef ?? 'unknown'), null)

  const checkOptions = dbIntegrityQueryOptions({ projectRef, operation: 'collation_check' })
  const { data: check, isError } = useQuery({
    ...checkOptions,
    enabled: checkOptions.enabled !== false && isEnabled,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  })

  const isVisible =
    isEnabled &&
    isDismissalLoaded &&
    !isError &&
    hasCollationIssues(check) &&
    !isCollationToastDismissed({ endedAt: check?.ended_at, dismissedAt })

  const endedAt = check?.ended_at

  useEffect(() => {
    mountedLayoutCount += 1
    return () => {
      mountedLayoutCount -= 1
      // Moving between sections mounts the next layout in the same commit, so by the time this
      // runs the count only reaches zero when the user has left the project
      queueMicrotask(() => {
        if (mountedLayoutCount === 0) dismissCollationCheckToast()
      })
    }
  }, [])

  useEffect(() => {
    if (toastProjectRef !== undefined && toastProjectRef !== projectRef) {
      dismissCollationCheckToast()
    }

    if (!projectRef) return

    if (!isVisible) {
      if (toastProjectRef === projectRef) dismissCollationCheckToast()
      return
    }
    if (toastProjectRef === projectRef) return
    toastProjectRef = projectRef

    toast.custom(
      (id) => (
        <CollationCheckToast
          id={id}
          projectRef={projectRef}
          onDismiss={() => setDismissedAt(endedAt ?? new Date().toISOString())}
        />
      ),
      { id: COLLATION_CHECK_TOAST_ID, duration: Infinity, position: 'bottom-right' }
    )
    track('collation_check_toast_exposed')
  }, [projectRef, isVisible, endedAt, setDismissedAt, track])
}
