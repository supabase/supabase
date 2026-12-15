import { Link } from '@tanstack/react-router'
import { CalendarClockIcon, ChevronRightIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import {
  Button,
  Card,
  cn,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectGroup,
  SelectLabel,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'ui'
import { EmptyStatePresentational } from 'ui-patterns/EmptyStatePresentational'

import {
  nextWindow,
  previewWindowEnd,
  useUpdatePreview,
  useUpdateScheduleSummary,
  weekdays,
} from './preview'
import { maintenanceWindowClassName } from './update-window.styles'
import {
  formatMinutes,
  getWeeklyWindowSegments,
  getDayWindowSegments,
  maintenanceMinutes,
  timeToMinutes,
} from './update-window.utils'
import { WeeklyWindowTime } from './WeeklyWindowTime'

export function OrganizationUpdateWindows({
  projects,
  allProjectsLoaded,
  viewPicker,
}: {
  projects: { ref: string; name: string }[]
  allProjectsLoaded: boolean
  viewPicker: ReactNode
}) {
  const [selection, setSelection] = useState<string | null>(null)
  const { commonDay, isReady, occupiedDays } = useUpdateScheduleSummary(
    projects.map((project) => project.ref)
  )
  const defaultSelection =
    allProjectsLoaded && isReady && commonDay !== undefined ? String(commonDay) : 'week'
  const selected = selection ?? defaultSelection
  const day = selected === 'week' ? undefined : Number(selected)
  const isEmptyDay = allProjectsLoaded && isReady && day !== undefined && !occupiedDays[day]
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        {viewPicker}
        <Select value={selected} onValueChange={setSelection}>
          <SelectTrigger aria-label="Timeline range" size="tiny" className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="week">Full week</SelectItem>
            <SelectSeparator />
            {allProjectsLoaded && isReady ? (
              [true, false].map(
                (affected) =>
                  occupiedDays.some((occupied) => occupied === affected) && (
                    <SelectGroup key={String(affected)}>
                      {!affected && occupiedDays.some(Boolean) && <SelectSeparator />}
                      <SelectLabel>{affected ? 'Affected' : 'Unaffected'}</SelectLabel>
                      {weekdays.map(
                        (name, index) =>
                          occupiedDays[index] === affected && (
                            <SelectItem key={name} value={String(index)}>
                              {name}s
                            </SelectItem>
                          )
                      )}
                    </SelectGroup>
                  )
              )
            ) : (
              <SelectGroup>
                <SelectLabel>Day of week</SelectLabel>
                {weekdays.map((name, index) => (
                  <SelectItem key={name} value={String(index)}>
                    {name}s
                  </SelectItem>
                ))}
              </SelectGroup>
            )}
          </SelectContent>
        </Select>
      </div>
      {isEmptyDay ? (
        <EmptyStatePresentational
          icon={CalendarClockIcon}
          title={`No update windows on ${weekdays[day]}s`}
          description="Choose another day or view the full week."
        />
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-44">Project</TableHead>
                <TableHead
                  className="min-w-[420px]"
                  aria-label={day === undefined ? undefined : 'Time of day in UTC'}
                >
                  {day === undefined ? (
                    <div className="grid grid-cols-7">
                      {weekdays.map((name) => (
                        <span key={name}>{name.slice(0, 3)}</span>
                      ))}
                    </div>
                  ) : (
                    <div className="flex justify-between tabular-nums">
                      {['00:00', '06:00', '12:00', '18:00', '24:00'].map((time) => (
                        <span key={time}>{time}</span>
                      ))}
                    </div>
                  )}
                </TableHead>
                <TableHead className="w-1">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map((project) => (
                <WindowRow key={project.ref} project={project} day={day} />
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  )
}

function WindowRow({ project, day }: { project: { ref: string; name: string }; day?: number }) {
  const { schedule } = useUpdatePreview(project.ref)
  const nextWeeklyWindow = nextWindow(schedule, new Date().toISOString())
  const end = timeToMinutes(schedule.start) + maintenanceMinutes
  const endDay = (schedule.day + Math.floor(end / 1440)) % 7
  const endLabel =
    endDay === schedule.day ? formatMinutes(end) : `${weekdays[endDay]} ${formatMinutes(end)}`
  const label = `${weekdays[schedule.day]} ${schedule.start} to ${endLabel} UTC`
  const segments =
    day === undefined ? getWeeklyWindowSegments(schedule) : getDayWindowSegments(schedule, day)
  const minutes = day === undefined ? 10080 : 1440
  const chartLabel = segments.length > 0 ? label : `No update window on ${weekdays[day ?? 0]}`
  return (
    <TableRow>
      <TableCell>
        <div className="flex flex-col gap-1">
          <span>{project.name}</span>
          <span className="whitespace-nowrap text-xs text-foreground-light tabular-nums">
            {weekdays[schedule.day].slice(0, 3)} {schedule.start} to {formatMinutes(end)} UTC
            {end >= 1440 && <span> (+1 day)</span>}
          </span>
        </div>
      </TableCell>
      <TableCell>
        <div
          role="img"
          aria-label={chartLabel}
          className="relative h-7 rounded-sm bg-surface-200 overflow-hidden"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-2 inset-x-0 grid opacity-40"
            style={{
              gridTemplateColumns: `repeat(${day === undefined ? 28 : 12}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: day === undefined ? 28 : 12 }, (_, tick) => (
              <span key={tick} className="border-r border-default last:border-r-0" />
            ))}
          </div>
          {segments.map((segment) => (
            <WeeklyWindowTime
              key={segment.start}
              start={nextWeeklyWindow}
              end={previewWindowEnd(nextWeeklyWindow, 'read-only')}
              label={label}
            >
              <button
                type="button"
                tabIndex={-1}
                aria-label={label}
                className={cn(
                  'absolute inset-y-1 cursor-help rounded-md shadow-sm',
                  maintenanceWindowClassName
                )}
                style={{
                  left: `${(segment.start / minutes) * 100}%`,
                  width: `${(segment.duration / minutes) * 100}%`,
                }}
              />
            </WeeklyWindowTime>
          ))}
        </div>
      </TableCell>
      <TableCell className="w-1">
        <Button
          asChild
          variant="text"
          size="tiny"
          className="-mx-1.5"
          icon={<ChevronRightIcon aria-hidden size={14} className="text-foreground-muted/60" />}
        >
          <Link
            to="/project/$ref/settings/updates"
            params={{ ref: project.ref }}
            aria-label={`Updates for ${project.name}`}
          />
        </Button>
      </TableCell>
    </TableRow>
  )
}
