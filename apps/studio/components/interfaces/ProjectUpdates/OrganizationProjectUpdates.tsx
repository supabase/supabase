import { Link, useNavigate } from '@tanstack/react-router'
import { ChevronRightIcon } from 'lucide-react'
import { useState } from 'react'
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
  ToggleGroup,
  ToggleGroupItem,
} from 'ui'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import { OrganizationUpdateWindows } from './OrganizationUpdateWindows'
import { formatUpdateTime, getUpdatePreview, useUpdatePreview, weekdays } from './preview'
import { UpdateStatus } from './UpdateStatus'
import { AlertError } from '@/components/ui/AlertError'
import { useOrgProjectsInfiniteQuery } from '@/data/projects/org-projects-infinite-query'
import { createNavigationHandler } from '@/lib/navigation'

export function OrganizationProjectUpdates({ slug }: { slug: string }) {
  const [view, setView] = useState('list')
  const projects = useOrgProjectsInfiniteQuery({ slug })
  const rows = projects.data?.pages.flatMap((page) => page.projects) ?? []

  if (projects.isError)
    return <AlertError error={projects.error} subject="Failed to load projects" />
  if (projects.isPending) return <LogoLoader />
  if (rows.length === 0)
    return <p className="text-sm text-foreground-light">No projects in this organization.</p>

  const viewPicker = (
    <ToggleGroup
      type="single"
      variant="segmented"
      size="sm"
      value={view}
      onValueChange={setView}
      allowDeselect={false}
      aria-label="Project updates view"
    >
      <ToggleGroupItem value="list">List</ToggleGroupItem>
      <ToggleGroupItem value="timeline">Timeline</ToggleGroupItem>
    </ToggleGroup>
  )
  return (
    <div className="flex flex-col gap-4">
      {view === 'list' && <div>{viewPicker}</div>}
      {view === 'list' && (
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
      )}
      {view === 'timeline' && (
        <OrganizationUpdateWindows
          projects={rows}
          allProjectsLoaded={projects.hasNextPage === false}
          viewPicker={viewPicker}
        />
      )}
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
        {update && <UpdateStatus scenario={preview.scenario} status={update.status} />}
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
