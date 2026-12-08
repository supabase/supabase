import { useNavigate } from '@tanstack/react-router'
import { CheckIcon, CopyIcon, MoreVerticalIcon, SettingsIcon } from 'lucide-react'
import { useState } from 'react'
import InlineSVG from 'react-inlinesvg'
import { toast } from 'sonner'
import {
  Button,
  copyToClipboard,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  GithubIcon,
  TableCell,
  TableRow,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import { inferProjectStatus } from './ProjectCard.utils'
import { ProjectCardStatus } from './ProjectCardStatus'
import { ProjectTypeBadge } from '@/components/interfaces/ProjectType/ProjectTypeBadge'
import { ComputeBadgeWrapper } from '@/components/ui/ComputeBadgeWrapper'
import PartnerIcon from '@/components/ui/PartnerIcon'
import type { IntegrationProjectConnection } from '@/data/integrations/integrations.types'
import { getManagedByFromOrganizationPartner } from '@/data/organizations/managed-by-utils'
import { getComputeSize, OrgProject } from '@/data/projects/org-projects-infinite-query'
import type { ResourceWarning } from '@/data/usage/resource-warnings-query'
import { useProjectTypeResolver } from '@/hooks/misc/useProjectType'
import { BASE_PATH } from '@/lib/constants'
import { MANAGED_BY } from '@/lib/constants/infrastructure'
import { createNavigationHandler } from '@/lib/navigation'
import { useTrack } from '@/lib/telemetry/track'
import type { Organization } from '@/types'

export interface ProjectTableRowProps {
  project: OrgProject
  organization?: Organization
  rewriteHref?: string
  githubIntegration?: IntegrationProjectConnection
  vercelIntegration?: IntegrationProjectConnection
  resourceWarnings?: ResourceWarning
}

export const ProjectTableRow = ({
  project,
  organization,
  rewriteHref,
  githubIntegration,
  vercelIntegration,
  resourceWarnings,
}: ProjectTableRowProps) => {
  const navigate = useNavigate()
  const track = useTrack()
  const { name, ref: projectRef } = project
  const projectStatus = inferProjectStatus(project.status)
  const { getProjectType } = useProjectTypeResolver()
  // Spark projects have no compute size, so their type takes the compute badge's place
  const isSpark = getProjectType(project).id === 'spark'
  const [isCopied, setIsCopied] = useState(false)

  const url = rewriteHref ?? `/project/${project.ref}`
  const isGithubIntegrated = githubIntegration !== undefined
  const isVercelIntegrated = vercelIntegration !== undefined
  const githubRepository = githubIntegration?.metadata.name ?? undefined
  const projectManagedBy = getManagedByFromOrganizationPartner(
    undefined,
    project.integration_source
  )
  const hasPartnerIcon = projectManagedBy !== MANAGED_BY.SUPABASE
  const handleNavigation = createNavigationHandler(url, navigate)

  const handleCopyProjectRef = (e: React.SyntheticEvent) => {
    e.stopPropagation()
    copyToClipboard(projectRef)
    setIsCopied(true)
    toast.success('Copied project ID to clipboard')
    track('org_project_card_action_clicked', { action: 'copy_id', viewMode: 'table' })
    setTimeout(() => setIsCopied(false), 2000)
  }

  return (
    <>
      <TableRow
        className="cursor-pointer hover:bg-surface-200 focus-inset"
        onClick={handleNavigation}
        onAuxClick={handleNavigation}
        onKeyDown={handleNavigation}
        tabIndex={0}
      >
        <TableCell>
          <div className="flex flex-col gap-y-2">
            <div>
              <h2 className="text-sm">{name}</h2>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    tabIndex={0}
                    onClick={handleCopyProjectRef}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        handleCopyProjectRef(e)
                      }
                    }}
                    className="inline-flex items-center gap-x-1 cursor-pointer border border-transparent border-dashed rounded-sm transition-colors hover:bg-surface-100 hover:border hover:border-strong group font-mono text-xs text-foreground-lighter hover:text-foreground-light px-1 -ml-1"
                  >
                    {projectRef}
                    {isCopied ? (
                      <CheckIcon size={12} strokeWidth={1.25} className="text-primary" />
                    ) : (
                      <CopyIcon
                        size={12}
                        strokeWidth={1.25}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      />
                    )}
                  </button>
                </TooltipTrigger>
                <TooltipContent>Copy project reference</TooltipContent>
              </Tooltip>
            </div>
            {(isGithubIntegrated || isVercelIntegrated || hasPartnerIcon) && (
              <div className="flex items-center gap-x-1.5">
                {isVercelIntegrated && (
                  <div className="bg-surface-100 w-5 h-5 p-1 border border-strong rounded-md flex items-center text-black dark:text-white">
                    <InlineSVG
                      src={`${BASE_PATH}/img/icons/vercel-icon.svg`}
                      title="Vercel Icon"
                      className="w-3"
                    />
                  </div>
                )}
                <PartnerIcon organization={{ managed_by: projectManagedBy }} />
                {isGithubIntegrated && (
                  <div className="bg-surface-100 flex items-center gap-x-0.5 h-5 pr-1 border border-strong rounded-md">
                    <div className="w-5 h-5 p-1 flex items-center">
                      <GithubIcon size={12} strokeWidth={1.5} />
                    </div>
                    {githubRepository && (
                      <p className="text-xs text-foreground-light truncate">{githubRepository}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </TableCell>
        <TableCell>
          <ProjectCardStatus
            projectStatus={projectStatus}
            resourceWarnings={resourceWarnings}
            renderMode="badge"
          />
        </TableCell>
        <TableCell>
          <div className="w-fit">
            {isSpark && <ProjectTypeBadge typeId="spark" />}
            {!isSpark && project.status !== 'INACTIVE' && (
              <ComputeBadgeWrapper
                slug={organization?.slug}
                projectRef={project.ref}
                cloudProvider={project.cloud_provider}
                computeSize={getComputeSize(project)}
                showTypeIcon
              />
            )}
            {!isSpark && project.status === 'INACTIVE' && (
              <span className="text-xs text-foreground-muted">–</span>
            )}
          </div>
        </TableCell>
        <TableCell>
          <span className="lowercase text-sm text-foreground-light">{project.region || 'N/A'}</span>
        </TableCell>
        <TableCell>
          {project.inserted_at ? (
            <TimestampInfo
              className="text-sm text-foreground-light"
              utcTimestamp={project.inserted_at}
            />
          ) : (
            <span className="text-sm text-foreground-light">N/A</span>
          )}
        </TableCell>
        <TableCell className="text-right">
          <div onClick={(e) => e.stopPropagation()}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  icon={<MoreVerticalIcon />}
                  aria-label={`Project ${name} actions`}
                  className="w-7"
                  onClick={(e) => e.stopPropagation()}
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                  className="gap-x-2"
                  onClick={(e) => {
                    e.stopPropagation()
                    track('org_project_card_action_clicked', {
                      action: 'settings',
                      viewMode: 'table',
                    })
                    navigate({
                      to: '/project/$ref/settings/general',
                      params: { ref: projectRef },
                    })
                  }}
                >
                  <SettingsIcon size={14} />
                  <span>Settings</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </TableCell>
      </TableRow>
    </>
  )
}
