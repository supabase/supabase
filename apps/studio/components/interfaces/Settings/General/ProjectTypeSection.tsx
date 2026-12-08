import { Button, Card, CardContent } from 'ui'
import { ComputeBadge } from 'ui-patterns/ComputeBadge'
import {
  PageSection,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'

import { ProjectTypeBadge } from '@/components/interfaces/ProjectType/ProjectTypeBadge'
import { useSelectedProjectType } from '@/hooks/misc/useProjectType'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { SPARK_SIZE } from '@/lib/project-types/project-types'
import { markAsSpark, openUpgradeDialog, unmarkAsSpark } from '@/state/spark-projects-mock'

/**
 * What the project runs on, shared compute or its own instance, and the upgrade between them.
 * The shared compute toggle is PROTOTYPE ONLY: it tags an existing project as Spark so shared
 * compute can be tried without the Spark API.
 */
export function ProjectTypeSection() {
  const { data: project } = useSelectedProjectQuery()
  const { projectType, isGraduating } = useSelectedProjectType()

  if (!project || project.parent_project_ref) return null

  const isSpark = projectType.id === 'spark'
  const canGraduate = projectType.graduatesTo !== undefined

  return (
    <PageSection id="compute">
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle>Compute</PageSectionTitle>
          <PageSectionDescription>What this project runs on</PageSectionDescription>
        </PageSectionSummary>
      </PageSectionMeta>
      <PageSectionContent>
        <Card>
          <CardContent>
            <div className="flex flex-col @lg:flex-row @lg:justify-between @lg:items-center gap-4">
              <div className="max-w-[420px]">
                <div className="flex items-center gap-x-2">
                  {isSpark ? (
                    <ProjectTypeBadge typeId={projectType.id} isGraduating={isGraduating} />
                  ) : (
                    <ComputeBadge infraComputeSize={project.infra_compute_size} />
                  )}
                </div>
                <p className="text-sm text-foreground-lighter">{projectType.description}</p>
              </div>
              {canGraduate && (
                <Button
                  variant="primary"
                  disabled={isGraduating}
                  onClick={() => openUpgradeDialog(project.ref)}
                >
                  {isGraduating ? 'Upgrading...' : 'Upgrade compute'}
                </Button>
              )}
            </div>
          </CardContent>
          {projectType.id !== 'multigres' && (
            <CardContent>
              <div className="flex flex-col @lg:flex-row @lg:justify-between @lg:items-center gap-4">
                <div className="max-w-[420px]">
                  <p className="text-sm">{`Run on ${SPARK_SIZE} compute (prototype)`}</p>
                  <p className="text-sm text-foreground-lighter">
                    Stored in this browser only. Shows this project as it would be on shared
                    compute.
                  </p>
                </div>
                <Button
                  variant="default"
                  disabled={isGraduating}
                  onClick={() => (isSpark ? unmarkAsSpark(project.ref) : markAsSpark(project.ref))}
                >
                  {isSpark ? `Stop using ${SPARK_SIZE}` : `Use ${SPARK_SIZE}`}
                </Button>
              </div>
            </CardContent>
          )}
        </Card>
      </PageSectionContent>
    </PageSection>
  )
}
