import { useParams } from 'common'
import { Button } from 'ui'

import { useInbox } from './useInbox'
import { useDemoProjectUpgrade } from '@/components/layouts/ProjectLayout/useDemoProjectUpgrade'

/**
 * Prototype only: replays the notifications, and puts the project into a degraded state to
 * preview the banner that state gets. They hang below the inbox, outside it, so they are
 * not mistaken for part of the design.
 */
export const InboxPrototypeControls = () => {
  const { ref } = useParams()
  const { reset } = useInbox()
  const { isUpgrading, toggle } = useDemoProjectUpgrade()

  return (
    <div className="absolute right-0 top-full mt-4 flex items-center gap-2">
      <Button variant="default" onClick={reset}>
        Show notifications again
      </Button>
      {ref !== undefined && (
        <Button variant="default" onClick={toggle}>
          {isUpgrading ? 'End simulated upgrade' : 'Simulate project upgrade'}
        </Button>
      )}
    </div>
  )
}
