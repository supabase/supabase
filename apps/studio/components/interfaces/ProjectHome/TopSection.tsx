import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ReactFlowProvider } from '@xyflow/react'
import { Badge, cn, Tooltip, TooltipContent, TooltipTrigger } from 'ui'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { InstanceConfiguration } from '../Settings/Infrastructure/InfrastructureConfiguration/InstanceConfiguration'
import { SchemaGraph } from '@/components/interfaces/Database/Schemas/SchemaGraph'
import { ActivityStats } from '@/components/interfaces/ProjectHome/ActivityStats'
import { ProjectConnectionValues } from '@/components/interfaces/ProjectHome/ProjectConnectionValues'
import { ProjectPausedState } from '@/components/layouts/ProjectLayout/PausedState/ProjectPausedState'
import { InlineLink } from '@/components/ui/InlineLink'
import { ProjectUpgradeFailedBanner } from '@/components/ui/ProjectUpgradeFailedBanner'
import { branchesQueryOptions } from '@/data/branches/branches-query'
import { useProjectDetailQuery } from '@/data/projects/project-detail-query'
import { useSelectedProjectType } from '@/hooks/misc/useProjectType'
import { useIsOrioleDb, useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { DOCS_URL, IS_PLATFORM, PROJECT_STATUS } from '@/lib/constants'
import { useGrant } from '@/lib/grants'

export const TopSection = () => {
  const isOrioleDb = useIsOrioleDb()
  const { data: project, isLoading } = useSelectedProjectQuery()
  const { data: parentProject } = useProjectDetailQuery({ ref: project?.parent_project_ref })

  const branchesProjectRef = project?.parent_project_ref ?? project?.ref
  const branchesGrant = useGrant('GET /v1/projects/{ref}/branches', {
    projectRef: branchesProjectRef,
  })
  const { data: branches } = useQuery(
    branchesQueryOptions({ projectRef: branchesProjectRef, grant: branchesGrant.grant })
  )

  const mainBranch = branches?.find((branch) => branch.is_default)
  const currentBranch = branches?.find((branch) => branch.project_ref === project?.ref)
  const isMainBranch = currentBranch?.name === mainBranch?.name

  const isPaused = project?.status === PROJECT_STATUS.INACTIVE
  const { projectType } = useSelectedProjectType()
  // Serverless projects have no instances to draw, so their tables take the diagram's place
  const showsSchemaGraph = projectType.id === 'spark' || projectType.shell === 'lightweight'
  const projectName =
    currentBranch && !isMainBranch
      ? currentBranch.name
      : project?.name
        ? project.name
        : 'Welcome to your project'

  if (isPaused) {
    return <ProjectPausedState />
  }

  return (
    <div className="flex flex-col gap-y-4">
      <div
        className={cn(
          'grid grid-cols-1 gap-8 py-0 w-full items-center',
          IS_PLATFORM && 'md:grid-cols-2'
        )}
      >
        <div className="flex flex-col">
          <div className="flex flex-row flex-wrap items-center gap-4 w-full">
            <div>
              {!isMainBranch && (
                <Link
                  to="/project/$ref"
                  params={{ ref: parentProject?.ref ?? '_' }}
                  className="text-sm text-foreground-light"
                >
                  {parentProject?.name}
                </Link>
              )}
              <div className="flex items-center gap-x-2">
                {isLoading ? (
                  <ShimmeringLoader className="w-32 py-0 h-[33.6px]" />
                ) : (
                  <h1 className="text-3xl">{projectName}</h1>
                )}
                {isOrioleDb && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Badge variant="warning">OrioleDB</Badge>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" align="start" className="max-w-80 text-center">
                      This project is using Postgres with OrioleDB which is currently in preview and
                      not suitable for production workloads. View our{' '}
                      <InlineLink href={`${DOCS_URL}/guides/database/orioledb`}>
                        documentation
                      </InlineLink>{' '}
                      for all limitations.
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>
              <ProjectConnectionValues projectRef={project?.ref} />
            </div>
          </div>
          {IS_PLATFORM && (
            <div className="mt-8">
              <ActivityStats />
            </div>
          )}
        </div>
        {IS_PLATFORM && (
          <div>
            <div
              className={cn(
                'w-full h-[400px] md:h-[500px] border border-muted rounded-md overflow-hidden flex flex-col relative'
              )}
            >
              {showsSchemaGraph ? (
                <ReactFlowProvider>
                  <SchemaGraph schema="public" embedded />
                </ReactFlowProvider>
              ) : (
                <InstanceConfiguration />
              )}
            </div>
          </div>
        )}
      </div>
      <ProjectUpgradeFailedBanner />
    </div>
  )
}
