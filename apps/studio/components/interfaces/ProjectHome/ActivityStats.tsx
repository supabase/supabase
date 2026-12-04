import { useQuery } from '@tanstack/react-query'
import { useParams } from 'common'
import dayjs from 'dayjs'
import { ArchiveIcon, BoxIcon, DatabaseIcon, GitBranchIcon, Loader2Icon } from 'lucide-react'
import { useMemo } from 'react'
import { Badge, cn, GithubIcon, Skeleton } from 'ui'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import { HighAvailabilityBadge } from './HighAvailabilityBadge'
import { ServiceStatus } from './ServiceStatus'
import { ProjectTypeBadge } from '@/components/interfaces/ProjectType/ProjectTypeBadge'
import { getInfrastructurePath } from '@/components/interfaces/Settings/Infrastructure/Infrastructure.utils'
import { ComputeBadgeWrapper } from '@/components/ui/ComputeBadgeWrapper'
import { DisableInteraction } from '@/components/ui/DisableInteraction'
import { SingleStat } from '@/components/ui/SingleStat'
import { branchesQueryOptions } from '@/data/branches/branches-query'
import { useBackupsQuery } from '@/data/database/backups-query'
import { DatabaseMigration, useMigrationsQuery } from '@/data/database/migrations-query'
import { useGitHubConnectionsQuery } from '@/data/integrations/github-connections-query'
import { useProjectCapability, useSelectedProjectType } from '@/hooks/misc/useProjectType'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { PROJECT_STATUS } from '@/lib/constants'
import { useGrant } from '@/lib/grants'
import { EMPTY_ARR } from '@/lib/void'

interface BranchStatValueProps {
  currentBranch?: { created_at?: string }
  isDefaultProject: boolean
  isError: boolean
  /** The project's type has no branches */
  isUnavailable: boolean
  isLoading: boolean
  latestNonDefaultBranch?: { name?: string }
}

export const BranchStatValue = ({
  currentBranch,
  isDefaultProject,
  isError,
  isUnavailable,
  isLoading,
  latestNonDefaultBranch,
}: BranchStatValueProps) => {
  if (isUnavailable) {
    return <p className="text-foreground-lighter">Unavailable</p>
  }

  if (isLoading) {
    return <Skeleton className="h-6 w-24" />
  }

  if (isError) {
    return <p className="text-foreground-lighter">Unable to load</p>
  }

  if (isDefaultProject) {
    return (
      <p
        className={cn('truncate min-w-0', !latestNonDefaultBranch && 'text-foreground-lighter')}
        title={latestNonDefaultBranch?.name ?? 'No branches'}
      >
        {latestNonDefaultBranch?.name ?? 'No branches'}
      </p>
    )
  }

  if (currentBranch?.created_at) {
    return (
      <TimestampInfo
        className="text-base"
        label={dayjs(currentBranch.created_at).fromNow()}
        utcTimestamp={currentBranch.created_at}
      />
    )
  }

  return <p className="text-foreground-lighter">Unknown</p>
}

export const ActivityStats = () => {
  const { ref } = useParams()
  const { data: project } = useSelectedProjectQuery()
  const { isSupported: isBranchingSupported } = useProjectCapability('branching')
  const { data: organization } = useSelectedOrganizationQuery()
  const parentProjectRef = project?.parent_project_ref ?? project?.ref

  const branchesGrant = useGrant('GET /v1/projects/{ref}/branches', {
    projectRef: parentProjectRef,
  })
  const {
    data: branchesData,
    isPending: isPendingBranches,
    isError: isBranchesQueryError,
  } = useQuery(
    branchesQueryOptions(
      { projectRef: parentProjectRef, grant: branchesGrant.grant },
      { enabled: isBranchingSupported }
    )
  )
  const isLoadingBranches =
    branchesGrant.status === 'loading' || (branchesGrant.status === 'granted' && isPendingBranches)
  const isBranchesError = isBranchesQueryError || branchesGrant.status === 'error'
  const isDefaultProject = project?.parent_project_ref === undefined
  const currentBranch = useMemo(
    () => (branchesData ?? []).find((b) => b.project_ref === ref),
    [branchesData, ref]
  )
  const latestNonDefaultBranch = useMemo(() => {
    const list = (branchesData ?? []).filter((b) => !b.is_default)
    if (list.length === 0) return undefined
    return list
      .slice()
      .sort(
        (a, b) =>
          new Date(b.created_at ?? b.updated_at).valueOf() -
          new Date(a.created_at ?? a.updated_at).valueOf()
      )[0]
  }, [branchesData])

  const { data: migrationsData = EMPTY_ARR, isPending: isLoadingMigrations } = useMigrationsQuery({
    projectRef: project?.ref,
    projectStatus: project?.status,
    connectionString: project?.connectionString,
  })
  const latestMigration = useMemo<DatabaseMigration | undefined>(
    () => migrationsData[0],
    [migrationsData]
  )
  const migrationLabelText =
    migrationsData.length === 0 ? 'No migrations' : (latestMigration?.name ?? 'Unknown')

  const { data: backupsData, isPending: isLoadingBackups } = useBackupsQuery({
    projectRef: project?.ref,
    projectStatus: project?.status,
  })
  const latestBackup = useMemo(() => {
    const list = backupsData?.backups ?? []
    if (list.length === 0) return undefined
    return list
      .slice()
      .sort((a, b) => new Date(b.inserted_at).valueOf() - new Date(a.inserted_at).valueOf())[0]
  }, [backupsData])

  const {
    data: githubConnections,
    isPending: isLoadingGithubConnections,
    isSuccess: isGithubConnectionsSuccess,
  } = useGitHubConnectionsQuery(
    { organizationId: organization?.id },
    { enabled: !!organization?.id }
  )
  const githubConnection = githubConnections?.find(
    (connection) => connection.project.ref === parentProjectRef
  )
  const isProjectComingUp = [PROJECT_STATUS.COMING_UP, PROJECT_STATUS.UNKNOWN].includes(
    project?.status ?? PROJECT_STATUS.UNKNOWN
  )
  const githubLabelText = githubConnection?.repository.name
    ? githubConnection.repository.name
    : isProjectComingUp
      ? 'Waiting for project...'
      : 'No repository connected'
  const integrationsPath = parentProjectRef
    ? `/project/${parentProjectRef}/settings/integrations`
    : undefined

  const { projectType, isGraduating } = useSelectedProjectType()
  const hasComputeSize = projectType.id !== 'spark'

  return (
    <div className="@container">
      <div className="grid grid-cols-1 @md:grid-cols-2 gap-2 @md:gap-6 flex-wrap">
        {/* While the project upgrades to Dedicated, its status is the upgrade */}
        {isGraduating ? (
          <SingleStat
            href={`/project/${ref}/upgrade`}
            icon={
              <Loader2Icon size={18} strokeWidth={1.5} className="animate-spin text-foreground" />
            }
            label={<span>Status</span>}
            value={<span>Upgrading</span>}
          />
        ) : (
          <ServiceStatus />
        )}

        <SingleStat
          href={
            hasComputeSize
              ? getInfrastructurePath(ref)
              : `/project/${ref}/settings/general#project-type`
          }
          icon={<BoxIcon size={18} strokeWidth={1.5} className="text-foreground" />}
          label={<span>Type</span>}
          trackingProperties={{ stat_type: 'compute' }}
          value={
            <div className="flex items-center gap-x-2 gap-y-1 flex-wrap">
              {projectType.id === 'multigres' && <HighAvailabilityBadge />}
              {projectType.id === 'spark' && <ProjectTypeBadge typeId="spark" />}
              {projectType.id === 'standard' && <Badge>{projectType.label}</Badge>}
              {/* Spark runs on shared infrastructure, so it has no compute size to show */}
              {hasComputeSize && project?.infra_compute_size && (
                <ComputeBadgeWrapper
                  projectRef={project?.ref}
                  slug={organization?.slug}
                  cloudProvider={project?.cloud_provider}
                  computeSize={project.infra_compute_size}
                />
              )}
            </div>
          }
        />

        <SingleStat
          href={integrationsPath}
          icon={<GithubIcon size={18} strokeWidth={1.5} className="text-foreground" />}
          label={<span>GitHub</span>}
          trackingProperties={
            isGithubConnectionsSuccess
              ? { stat_type: 'github', stat_value: githubConnection ? 1 : 0 }
              : undefined
          }
          value={
            isLoadingGithubConnections ? (
              <Skeleton className="h-6 w-24" />
            ) : (
              <p
                className={cn('truncate min-w-0', !githubConnection && 'text-foreground-lighter')}
                title={githubLabelText}
              >
                {githubLabelText}
              </p>
            )
          }
        />

        <DisableInteraction disabled={!isBranchingSupported} aria-disabled={!isBranchingSupported}>
          <SingleStat
            href={isBranchingSupported ? `/project/${ref}/branches` : undefined}
            icon={<GitBranchIcon size={18} strokeWidth={1.5} className="text-foreground" />}
            label={<span>{isDefaultProject ? 'Recent branch' : 'Branch Created'}</span>}
            trackingProperties={{
              stat_type: 'branches',
              stat_value: branchesData?.length ?? 0,
            }}
            value={
              <BranchStatValue
                currentBranch={currentBranch}
                isDefaultProject={isDefaultProject}
                isError={isBranchesError}
                isUnavailable={!isBranchingSupported}
                isLoading={isLoadingBranches}
                latestNonDefaultBranch={latestNonDefaultBranch}
              />
            }
          />
        </DisableInteraction>

        <SingleStat
          href={`/project/${ref}/database/migrations`}
          icon={<DatabaseIcon size={18} strokeWidth={1.5} className="text-foreground" />}
          label={<span>Last migration</span>}
          trackingProperties={{
            stat_type: 'migrations',
            stat_value: migrationsData?.length ?? 0,
          }}
          value={
            isLoadingMigrations ? (
              <Skeleton className="h-6 w-24" />
            ) : (
              <p
                className={cn(
                  'truncate min-w-0',
                  !!latestMigration ? 'text-foreground' : 'text-foreground-lighter'
                )}
                title={migrationLabelText}
              >
                {migrationLabelText}
              </p>
            )
          }
        />

        <SingleStat
          href={`/project/${ref}/database/backups/scheduled`}
          icon={<ArchiveIcon size={18} strokeWidth={1.5} className="text-foreground" />}
          label={<span>Last backup</span>}
          trackingProperties={{
            stat_type: 'backups',
            stat_value: backupsData?.backups?.length ?? 0,
          }}
          value={
            isLoadingBackups ? (
              <Skeleton className="h-6 w-24" />
            ) : backupsData?.pitr_enabled ? (
              <p>PITR enabled</p>
            ) : latestBackup ? (
              <TimestampInfo
                className="text-base"
                displayAs="utc"
                label={dayjs(latestBackup.inserted_at).fromNow()}
                utcTimestamp={latestBackup.inserted_at}
              />
            ) : (
              <p className="text-foreground-lighter">No backups</p>
            )
          }
        />
      </div>
    </div>
  )
}
