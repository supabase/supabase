import { Button, Card, CardContent } from 'ui'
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
import { markAsSpark, openUpgradeDialog, unmarkAsSpark } from '@/state/spark-projects-mock'

/**
 * The project's type and its upgrade. The "Treat as Spark" row is PROTOTYPE ONLY: it tags an
 * existing project so the lightweight Studio can be tried without the Spark API.
 */
export function ProjectTypeSection() {
  const { data: project } = useSelectedProjectQuery()
  const { projectType, isGraduating } = useSelectedProjectType()

  if (!project || project.parent_project_ref) return null

  const isSpark = projectType.id === 'spark'
  const canGraduate = projectType.graduatesTo !== undefined

  return (
    <PageSection id="project-type">
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle>Project type</PageSectionTitle>
          <PageSectionDescription>
            What this project runs on and what it includes
          </PageSectionDescription>
        </PageSectionSummary>
      </PageSectionMeta>
      <PageSectionContent>
        <Card>
          <CardContent>
            <div className="flex flex-col @lg:flex-row @lg:justify-between @lg:items-center gap-4">
              <div className="max-w-[420px]">
                <div className="flex items-center gap-x-2">
                  <p className="text-sm">{projectType.label}</p>
                  <ProjectTypeBadge typeId={projectType.id} isGraduating={isGraduating} />
                </div>
                <p className="text-sm text-foreground-lighter">{projectType.description}</p>
              </div>
              {canGraduate && (
                <Button
                  variant="primary"
                  disabled={isGraduating}
                  onClick={() => openUpgradeDialog(project.ref)}
                >
                  {isGraduating ? 'Upgrading...' : 'Upgrade project'}
                </Button>
              )}
            </div>
          </CardContent>
          {projectType.id !== 'multigres' && (
            <CardContent>
              <div className="flex flex-col @lg:flex-row @lg:justify-between @lg:items-center gap-4">
                <div className="max-w-[420px]">
                  <p className="text-sm">Treat as Spark (prototype)</p>
                  <p className="text-sm text-foreground-lighter">
                    Stored in this browser only. Shows the lightweight Studio for this project.
                  </p>
                </div>
                <Button
                  variant="default"
                  disabled={isGraduating}
                  onClick={() => (isSpark ? unmarkAsSpark(project.ref) : markAsSpark(project.ref))}
                >
                  {isSpark ? 'Stop treating as Spark' : 'Treat as Spark'}
                </Button>
              </div>
            </CardContent>
          )}
        </Card>
      </PageSectionContent>
    </PageSection>
  )
}
