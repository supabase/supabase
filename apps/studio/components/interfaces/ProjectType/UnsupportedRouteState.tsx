import { Link } from '@tanstack/react-router'
import { ZapIcon } from 'lucide-react'
import { Button } from 'ui'
import { EmptyStatePresentational } from 'ui-patterns/EmptyStatePresentational'

import { useSelectedProjectType } from '@/hooks/misc/useProjectType'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import {
  CAPABILITY_LABELS,
  getCapability,
  type ProjectCapability,
} from '@/lib/project-types/project-types'
import { openUpgradeDialog } from '@/state/spark-projects-mock'

/**
 * Shown in place of a page the project type hides from navigation, for anyone who arrives by URL,
 * bookmark or a link written for full projects.
 */
export function UnsupportedRouteState({ capability }: { capability?: ProjectCapability }) {
  const { data: project } = useSelectedProjectQuery()
  const { projectType } = useSelectedProjectType()
  const result = capability ? getCapability(projectType.id, capability) : undefined
  const reason =
    result === undefined || result.isSupported
      ? `Not included on ${projectType.unavailableOn}. ${projectType.graduatesTo ? 'Choose a larger size to use it.' : ''}`.trim()
      : result.reason
  const title = capability
    ? `${CAPABILITY_LABELS[capability]} unavailable on ${projectType.unavailableOn}`
    : `Unavailable on ${projectType.unavailableOn}`

  return (
    <div className="flex h-full w-full items-center justify-center p-8">
      <EmptyStatePresentational
        icon={ZapIcon}
        title={title}
        description={reason}
        className="w-full max-w-md"
      >
        <div className="flex items-center gap-x-2">
          {projectType.graduatesTo !== undefined && project && (
            <Button variant="primary" onClick={() => openUpgradeDialog(project.ref)}>
              Upgrade compute
            </Button>
          )}
          {project && (
            <Button asChild variant="default">
              <Link to="/project/$ref" params={{ ref: project.ref }}>
                Back to overview
              </Link>
            </Button>
          )}
        </div>
      </EmptyStatePresentational>
    </div>
  )
}
