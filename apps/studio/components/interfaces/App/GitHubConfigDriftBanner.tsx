import { Link, useParams } from '@tanstack/react-router'
import { AnimatePresence } from 'motion/react'

import { HeaderBanner } from '../Organization/HeaderBanner'
import { useSelectedGitHubConfigDrift } from '@/hooks/misc/useGitHubConfigDrift'

export function GitHubConfigDriftBanner() {
  const ref = useParams({ strict: false, shouldThrow: false, select: (p) => p?.ref })
  const { hasConfigurationIssues, summary } = useSelectedGitHubConfigDrift()

  const driftCount = summary.driftedFields.length
  const settingsLabel = `${driftCount} managed ${driftCount === 1 ? 'setting differs' : 'settings differ'}`

  return (
    <AnimatePresence initial={false}>
      {hasConfigurationIssues && ref && (
        <HeaderBanner
          key="github-config-drift-banner"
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
