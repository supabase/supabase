import { Link, useNavigate } from '@tanstack/react-router'
import { ChevronRightIcon } from 'lucide-react'
import {
  Button,
  Card,
  LogoLoader,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'ui'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import { formatUpdateTime, getUpdatePreview, useUpdatePreview, weekdays } from './preview'
import { AlertError } from '@/components/ui/AlertError'
import { StateDot, type StateDotVariant } from '@/components/ui/StateDot'
import { useOrgProjectsInfiniteQuery } from '@/data/projects/org-projects-infinite-query'
import { createNavigationHandler } from '@/lib/navigation'

const updateStatusVariants: Partial<
  Record<ReturnType<typeof useUpdatePreview>['scenario'], StateDotVariant>
> = {
  running: 'warning',
  emergency: 'destructive',
  retry: 'warning',
  failed: 'destructive',
}

export function OrganizationProjectUpdates({ slug }: { slug: string }) {
  const projects = useOrgProjectsInfiniteQuery({ slug })
  const rows = projects.data?.pages.flatMap((page) => page.projects) ?? []

  if (projects.isError)
    return <AlertError error={projects.error} subject="Failed to load projects" />
  if (projects.isPending) return <LogoLoader />
  if (rows.length === 0)
    return <p className="text-sm text-foreground-light">No projects in this organization.</p>

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Project</TableHead>
              <TableHead>Weekly window (UTC)</TableHead>
              <TableHead>Update time (UTC)</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-1">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((project) => (
              <ProjectUpdateRow key={project.ref} projectRef={project.ref} name={project.name} />
            ))}
          </TableBody>
        </Table>
      </Card>
      {projects.hasNextPage && (
        <div>
          <Button loading={projects.isFetchingNextPage} onClick={() => projects.fetchNextPage()}>
            Load more
          </Button>
        </div>
      )}
    </div>
  )
}

function ProjectUpdateRow({ projectRef, name }: { projectRef: string; name: string }) {
  const navigate = useNavigate()
  const preview = useUpdatePreview(projectRef)
  const update = getUpdatePreview(preview, projectRef)
  const handleNavigation = createNavigationHandler(
    `/project/${projectRef}/settings/updates`,
    navigate
  )

  return (
    <TableRow
      className="relative cursor-pointer focus-inset"
      tabIndex={0}
      onClick={handleNavigation}
      onAuxClick={handleNavigation}
      onKeyDown={(event) => {
        if (event.currentTarget === event.target) handleNavigation(event)
      }}
    >
      <TableCell>{name}</TableCell>
      <TableCell className="whitespace-nowrap tabular-nums">
        {weekdays[preview.schedule.day].slice(0, 3)} {preview.schedule.start}
      </TableCell>
      <TableCell>
        {update ? (
          <span
            onClick={(event) => event.stopPropagation()}
            onAuxClick={(event) => event.stopPropagation()}
          >
            <TimestampInfo
              className="text-sm"
              utcTimestamp={update.time}
              label={formatUpdateTime(update.time)}
              tabIndex={0}
            />
          </span>
        ) : (
          'No update scheduled'
        )}
      </TableCell>
      <TableCell>
        {update && (
          <StateDot
            variant={updateStatusVariants[preview.scenario] ?? 'default'}
            isPulsing={preview.scenario === 'running' || preview.scenario === 'emergency'}
            labelClassName="text-foreground-light"
          >
            {update.status}
          </StateDot>
        )}
      </TableCell>
      <TableCell className="w-1">
        <ChevronRightIcon aria-hidden size={14} className="text-foreground-muted/60" />
        <Link
          to="/project/$ref/settings/updates"
          params={{ ref: projectRef }}
          tabIndex={-1}
          className="sr-only"
          onClick={(event) => event.stopPropagation()}
          onAuxClick={(event) => event.stopPropagation()}
        >
          Updates for {name}
        </Link>
      </TableCell>
    </TableRow>
  )
}
