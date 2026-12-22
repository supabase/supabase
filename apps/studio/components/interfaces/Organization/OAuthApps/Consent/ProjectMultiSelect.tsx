import { useIntersectionObserver } from '@uidotdev/usehooks'
import { components } from 'api-types'
import { useEffect, useId } from 'react'
import { cn, RadioGroup, RadioGroupItem } from 'ui'
import {
  MultiSelector,
  MultiSelectorContent,
  MultiSelectorInput,
  MultiSelectorItem,
  MultiSelectorList,
  MultiSelectorTrigger,
} from 'ui-patterns/multi-select'

import type { OAuthDatabaseAccessReadiness } from '@/data/oauth-apps/oauth-apps-database-access-readiness-query'
import { PROJECT_STATUS } from '@/lib/constants'

export const MAX_SELECTED_PROJECTS = 10

export interface ProjectMultiSelectProps {
  projects: components['schemas']['OrganizationProjectsResponse_Output']['projects']
  selectedProjectRefs: string[]
  selectedProjects: components['schemas']['OrganizationProjectsResponse_Output']['projects']
  onChange: (selectedProjects: string[]) => void
  maxSelected?: number
  error?: string
  flaggedRefs?: string[]
  unavailableRefs?: string[]
  readinessIssues?: Partial<Record<string, OAuthDatabaseAccessReadiness>>
  allProjectsSelected?: boolean
  /** Paused projects can't be set up for database token access, so they can't be newly selected */
  disablePausedSelection?: boolean
  onAllProjectsChange?: (selected: boolean) => void
  onSearchChange: (query: string) => void
  onLoadMore: () => void
}

export const ProjectMultiSelect = ({
  projects,
  selectedProjects,
  selectedProjectRefs,
  onChange,
  maxSelected = MAX_SELECTED_PROJECTS,
  error,
  flaggedRefs = [],
  unavailableRefs = [],
  readinessIssues = {},
  allProjectsSelected = false,
  disablePausedSelection = false,
  onAllProjectsChange,
  onSearchChange,
  onLoadMore,
}: ProjectMultiSelectProps) => {
  const labelId = useId()
  const hasFlagged = flaggedRefs.length > 0
  const atCap = selectedProjects.length >= maxSelected
  const showCounter = selectedProjects.length >= maxSelected - 2
  const [sentinelRef, entry] = useIntersectionObserver({
    threshold: 0,
    rootMargin: '0px',
  })

  useEffect(() => {
    if (entry?.isIntersecting) {
      onLoadMore?.()
    }
  }, [entry, onLoadMore])

  const handleValuesChange = (nextRefs: string[]) => {
    if (nextRefs.length > maxSelected) return
    onChange(nextRefs)
  }

  const renderProjectName = (ref: string, name: string) => (
    <>
      {Boolean(readinessIssues[ref]?.issues.length || readinessIssues[ref]?.enables_ssl) && (
        <>
          <span
            className={cn(
              'mr-1.5 inline-block size-1.5 rounded-full group-data-[state=open]:hidden',
              readinessIssues[ref]?.issues.length ? 'bg-warning' : 'bg-foreground-muted/75'
            )}
            aria-hidden
          />
          <span className="sr-only">Database setup notice: </span>
        </>
      )}
      {name}
    </>
  )

  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <h2
          id={labelId}
          className={cn(
            'font-sans text-sm font-medium',
            hasFlagged ? 'text-destructive' : 'text-foreground'
          )}
        >
          Projects
        </h2>
        {!allProjectsSelected && showCounter && (
          <p className="text-xs text-foreground-lighter">
            {selectedProjectRefs.length}/{maxSelected}
          </p>
        )}
      </div>

      {onAllProjectsChange && (
        <RadioGroup
          aria-labelledby={labelId}
          value={allProjectsSelected ? 'all' : 'selected'}
          onValueChange={(value) => onAllProjectsChange(value === 'all')}
          className="gap-2 py-1"
        >
          <label
            htmlFor={`${labelId}-all`}
            className="flex cursor-pointer items-center gap-2 text-sm"
          >
            <RadioGroupItem id={`${labelId}-all`} value="all" />
            All current and future projects
          </label>
          <label
            htmlFor={`${labelId}-selected`}
            className="flex cursor-pointer items-center gap-2 text-sm"
          >
            <RadioGroupItem id={`${labelId}-selected`} value="selected" />
            Selected projects only
          </label>
        </RadioGroup>
      )}

      {!allProjectsSelected && (
        <>
          <MultiSelector
            values={selectedProjectRefs}
            onValuesChange={handleValuesChange}
            onSearchChange={onSearchChange}
            shouldFilter={false}
          >
            <MultiSelectorTrigger
              id="projects"
              aria-labelledby={labelId}
              className="group"
              aria-describedby="projects-description"
              label="Select projects..."
              badgeLimit={2}
              deletableBadge
              renderValue={(value) =>
                renderProjectName(
                  value,
                  selectedProjects.find((project) => project.ref === value)?.name ?? value
                )
              }
            />
            <MultiSelectorContent>
              <MultiSelectorInput placeholder="Search projects" showResetIcon />
              <MultiSelectorList emptyLabel="No projects found">
                {projects.map((project) => {
                  const isSelected = selectedProjectRefs.some((ref) => ref === project.ref)
                  const isPausedBlocked =
                    disablePausedSelection && project.status === PROJECT_STATUS.INACTIVE
                  return (
                    <MultiSelectorItem
                      key={project.ref}
                      value={project.ref}
                      disabled={(atCap || isPausedBlocked) && !isSelected}
                    >
                      <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
                        <span>
                          {project.name}
                          {isPausedBlocked && (
                            <span className="text-foreground-lighter"> - Paused</span>
                          )}
                          {unavailableRefs.includes(project.ref) && (
                            <span className="text-foreground-lighter"> - Permission issues</span>
                          )}
                        </span>
                        {Boolean(readinessIssues[project.ref]?.issues.length) && (
                          <>
                            <span
                              className="size-1.5 shrink-0 rounded-full bg-warning"
                              aria-hidden
                            />
                            <span className="sr-only">Blocks authorization</span>
                          </>
                        )}
                        {!readinessIssues[project.ref]?.issues.length &&
                          readinessIssues[project.ref]?.enables_ssl && (
                            <>
                              <span
                                className="size-1.5 shrink-0 rounded-full bg-foreground-muted/75"
                                aria-hidden
                              />
                              <span className="sr-only">SSL enforcement will be enabled</span>
                            </>
                          )}
                      </span>
                    </MultiSelectorItem>
                  )
                })}
                <span ref={sentinelRef} />
              </MultiSelectorList>
            </MultiSelectorContent>
          </MultiSelector>
        </>
      )}

      <div id="projects-description" aria-live="polite">
        {hasFlagged && flaggedRefs.length > 0 && (
          <p className="text-xs text-destructive">
            {selectedProjectRefs.length > 1
              ? `${flaggedRefs.length} of ${selectedProjectRefs.length} ${selectedProjectRefs.length === 1 ? 'project has' : 'projects have'} issues`
              : `${flaggedRefs.length} project has issues`}
          </p>
        )}
        {atCap && (
          <p className="text-xs text-foreground-lighter">
            Maximum reached. Deselect a project to choose a different one.
          </p>
        )}
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>
    </div>
  )
}
