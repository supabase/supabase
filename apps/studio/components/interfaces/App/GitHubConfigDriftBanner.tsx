import { Link } from '@tanstack/react-router'
import { useParams } from 'common'
import { AnimatePresence } from 'motion/react'

import { InboxNotice } from '@/components/interfaces/Inbox/InboxNotice'
import { useSelectedGitHubConfigDrift } from '@/hooks/misc/useGitHubConfigDrift'

export function GitHubConfigDriftBanner() {
  const { ref } = useParams()
  const { hasConfigurationIssues, summary } = useSelectedGitHubConfigDrift()

  const driftCount = summary.driftedFields.length
  const settingsLabel = `${driftCount} managed ${driftCount === 1 ? 'setting differs' : 'settings differ'}`

  return (
    <AnimatePresence initial={false}>
      {hasConfigurationIssues && ref && (
        <InboxNotice
          key="github-config-drift-banner"
          id={`github-config-drift-${ref}`}
          variant="warning"
          title="Code configuration needs attention"
          description={
            <>
              Current environment values are active; {settingsLabel}.{' '}
              <Link to="/project/$ref/settings/code-configuration" params={{ ref }}>
                Review configuration
              </Link>
            </>
          }
        />
      )}
    </AnimatePresence>
  )
}
