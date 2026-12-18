import { Link } from '@tanstack/react-router'
import { AnimatePresence } from 'motion/react'

import { HeaderBanner } from '../Organization/HeaderBanner'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { useSelectedGitHubConfigDrift } from '@/hooks/misc/useGitHubConfigDrift'

export function GitHubConfigDriftBanner() {
  const ref = useProjectRef()
  const { hasConfigurationIssues, summary } = useSelectedGitHubConfigDrift()

  const driftCount = summary.driftedFields.length
  const settingsLabel = `${driftCount} managed ${driftCount === 1 ? 'setting differs' : 'settings differ'}`

  return (
    <AnimatePresence initial={false}>
      {hasConfigurationIssues && (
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
