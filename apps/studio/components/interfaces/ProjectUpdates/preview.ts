import dayjs from 'dayjs'
import { proxy, useSnapshot } from 'valtio'

import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'

export const SHOW_PROJECT_UPDATES_PREVIEW =
  process.env.NODE_ENV === 'development' && import.meta.env.VITE_PROJECT_UPDATES_PREVIEW === 'true'

export const scenarios = {
  scheduled: 'Scheduled',
  critical: 'Critical update',
  running: 'In progress',
  emergency: 'Emergency update',
  completed: 'Completed',
  retry: 'Failed, retry scheduled',
  failed: 'Failed, needs attention',
  empty: 'No update scheduled',
} as const

type Scenario = keyof typeof scenarios
type Access = 'editable' | 'read-only' | 'free'
export const weekdays = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]
const defaultSchedule = { day: 0, start: '06:00' }

type PreviewState = {
  scenario: Scenario
  schedule: typeof defaultSchedule
  access: Access
  deferTo?: string
  startedAt?: string
  backupOverlap?: boolean
  emptyHistory?: boolean
}

const initial: PreviewState = {
  scenario: 'scheduled',
  schedule: defaultSchedule,
  access: 'editable',
}
const previews = proxy<Partial<Record<string, PreviewState>>>({})
const DISMISSALS = 'studio-project-updates-preview-dismissals'

export function useUpdateDismissals() {
  return useLocalStorageQuery<string[]>(DISMISSALS, [])
}

export function useUpdatePreview(ref: string) {
  const state = useSnapshot(previews)[ref] ?? initial

  function patch(values: Partial<PreviewState>) {
    previews[ref] = { ...(previews[ref] ?? initial), ...values }
  }

  return {
    ...state,
    patch,
    setScenario: (scenario: Scenario) =>
      patch({ scenario, deferTo: undefined, startedAt: undefined }),
  }
}

export function isUpdateScenario(value: string): value is Scenario {
  return Object.hasOwn(scenarios, value)
}

export function formatUpdateTime(value: string) {
  return dayjs.utc(value).format('MMM D, YYYY [at] HH:mm [UTC]')
}

export function nextWindow(schedule: typeof defaultSchedule, after: string) {
  const date = dayjs.utc(after)
  const [hour, minute] = schedule.start.split(':').map(Number)
  const candidate = date
    .startOf('day')
    .add(schedule.day - date.day(), 'day')
    .hour(hour)
    .minute(minute)
  return (candidate.isAfter(date) ? candidate : candidate.add(1, 'week')).toISOString()
}

export type UpdateRun = {
  title: string
  status: string
  time: string
  description: string
}

export type UpdateHistoryRun = UpdateRun & {
  scheduledEnd?: string
  startedAt?: string
  endedAt?: string
  downtime?: string
}

export function getUpdatePreview(
  state: Pick<PreviewState, 'scenario' | 'deferTo' | 'startedAt'>,
  projectRef: string
) {
  const { scenario, deferTo, startedAt } = state
  if (scenario === 'empty' || scenario === 'completed') return null

  const offset = ((projectRef.charCodeAt(projectRef.length - 1) || 0) % 3) * 10
  const scheduled = dayjs.utc('2026-11-15T06:00:00Z').add(offset, 'minute').toISOString()
  const urgent = scenario === 'critical' || scenario === 'emergency'
  const title = urgent ? 'Infrastructure security patch' : 'Postgres and operating system updates'
  const status = scenario === 'critical' ? 'Scheduled' : scenarios[scenario]
  let time = deferTo ?? scheduled
  if (scenario === 'running')
    time = startedAt ?? dayjs.utc(scheduled).add(2, 'minute').toISOString()
  if (scenario === 'emergency') time = '2026-11-13T15:00:00Z'
  if (scenario === 'retry') time = dayjs.utc(scheduled).add(1, 'week').toISOString()

  let description = 'Connections may drop briefly during this update.'
  if (scenario === 'failed')
    description = 'Connections may still fail. Supabase is working to restore the project.'
  if (scenario === 'retry')
    description = 'Supabase restored the project and will retry in the next window.'
  if (scenario === 'emergency')
    description = 'This emergency update is running outside the weekly window.'

  return { title, status, time, description }
}

export const exampleHistory: UpdateHistoryRun[] = [
  {
    title: 'Operating system security patches',
    status: 'Completed',
    time: '2026-11-08T06:00:00Z',
    scheduledEnd: '2026-11-08T06:30:00Z',
    startedAt: '2026-11-08T06:13:00Z',
    endedAt: '2026-11-08T06:23:00Z',
    description: 'Installed operating system security patches.',
    downtime: '41 seconds',
  },
  {
    title: 'Postgres minor update',
    status: 'Completed',
    time: '2026-11-01T06:00:00Z',
    scheduledEnd: '2026-11-01T06:30:00Z',
    startedAt: '2026-11-01T06:09:00Z',
    endedAt: '2026-11-01T06:20:00Z',
    description: 'Updated Postgres from 15.8 to 15.10.',
    downtime: '1 minute, 12 seconds',
  },
]
