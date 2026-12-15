import { useQueries } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { useMemo } from 'react'

import { isInsideScheduleCutoff } from './schedule-cutoff.utils'
import { getDayWindowSegments, getSharedWindowDay } from './update-window.utils'
import type { MajorUpgradeState } from '@/components/interfaces/Settings/General/Infrastructure/ProjectUpgradeAlert'
import { getLocalStorageQueryOptions, useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'

export const SHOW_PROJECT_UPDATES_PREVIEW =
  process.env.NODE_ENV === 'development' && import.meta.env.VITE_PROJECT_UPDATES_PREVIEW === 'true'

export const scenarios = {
  scheduled: 'Scheduled',
  deferred: 'Deferred',
  critical: 'Critical update',
  running: 'In progress',
  emergency: 'Emergency update',
  completed: 'Completed',
  retry: 'Failed, retry scheduled',
  failed: 'Failed, needs attention',
  empty: 'No update scheduled',
} as const

type Scenario = keyof typeof scenarios
export const scheduleChangeModes = [
  { value: 'available', label: 'Can reschedule' },
  { value: 'cutoff', label: 'Inside 10-minute cutoff' },
  { value: 'race', label: 'Locks while saving' },
] as const

type ScheduleChangeMode = (typeof scheduleChangeModes)[number]['value']

type Access = 'editable' | 'read-only' | 'free'
export const historyOptions = [
  { value: 'short', label: 'A few runs' },
  { value: 'typical', label: 'Typical activity' },
  { value: 'urgent', label: 'Critical and emergency' },
  { value: 'empty', label: 'No runs' },
] as const

type HistoryOption = (typeof historyOptions)[number]['value']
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

export type UpdateScheduleValue = typeof defaultSchedule
export const backupWindow = { start: '02:00', end: '02:30' }

type PreviewState = {
  scenario: Scenario
  schedule: typeof defaultSchedule
  access: Access
  deferTo?: string
  startedAt?: string
  history: HistoryOption
  postgresUpgradeAvailable?: boolean
  scheduleChangeMode: ScheduleChangeMode
  pendingUpdateAt?: string
  pendingUpdateLocked?: boolean
}

const initial: PreviewState = {
  scenario: 'scheduled',
  schedule: defaultSchedule,
  access: 'editable',
  history: 'typical',
  scheduleChangeMode: 'available',
}
const DISMISSALS = 'studio-project-updates-preview-dismissals'

export function useUpdateDismissals() {
  return useLocalStorageQuery<string[]>(DISMISSALS, [])
}

const projectUpdateStorageKey = (ref: string) => `studio-project-updates-preview:${ref}`

export function useUpdateScheduleSummary(projectRefs: string[]) {
  const { commonDay, isReady, occupiedDays } = useQueries({
    queries: projectRefs.map((ref) =>
      getLocalStorageQueryOptions<PreviewState>(projectUpdateStorageKey(ref), initial)
    ),
    combine: (results) => ({
      commonDay: getSharedWindowDay(
        results.map((query) => query.data?.schedule ?? initial.schedule)
      ),
      occupiedDays: weekdays.map((_, day) =>
        results.some(
          (query) => getDayWindowSegments(query.data?.schedule ?? initial.schedule, day).length > 0
        )
      ),
      isReady: results.length > 0 && results.every((query) => query.isSuccess),
    }),
  })
  return useMemo(() => ({ commonDay, isReady, occupiedDays }), [commonDay, isReady, occupiedDays])
}

export function useUpdatePreview(ref: string) {
  const [state, setState] = useLocalStorageQuery<PreviewState>(
    projectUpdateStorageKey(ref),
    initial
  )

  function patch(values: Partial<PreviewState>) {
    setState((current) => ({ ...initial, ...current, ...values }))
  }

  function saveSchedule(schedule: UpdateScheduleValue) {
    setState((current) => {
      const latest = { ...initial, ...current }
      const pending = getUpdatePreview(latest, ref)
      const canReschedule = latest.scenario === 'scheduled' || latest.scenario === 'deferred'
      if (!canReschedule || !pending) return { ...latest, schedule }

      const locked =
        latest.pendingUpdateLocked ||
        latest.scheduleChangeMode === 'race' ||
        isInsideScheduleCutoff(pending.time, Date.now())
      if (locked) {
        return { ...latest, schedule, pendingUpdateAt: pending.time, pendingUpdateLocked: true }
      }
      return {
        ...latest,
        schedule,
        scenario: 'scheduled',
        deferTo: undefined,
        pendingUpdateAt: undefined,
        pendingUpdateLocked: false,
      }
    })
  }

  function deferUpdate(deferTo: string) {
    let didDefer = false
    setState((current) => {
      const latest = { ...initial, ...current }
      const pending = getUpdatePreview(latest, ref)
      if (!pending) return latest
      if (latest.pendingUpdateLocked || isInsideScheduleCutoff(pending.time, Date.now())) {
        return { ...latest, pendingUpdateAt: pending.time, pendingUpdateLocked: true }
      }
      didDefer = true
      return { ...latest, deferTo }
    })
    return didDefer
  }

  function setScheduleChangeMode(scheduleChangeMode: ScheduleChangeMode) {
    const minutesUntilStart = scheduleChangeMode === 'cutoff' ? 5 : 15
    patch({
      scenario: 'scheduled',
      scheduleChangeMode,
      pendingUpdateAt:
        scheduleChangeMode === 'available'
          ? undefined
          : dayjs.utc().add(minutesUntilStart, 'minute').startOf('minute').toISOString(),
      pendingUpdateLocked: false,
      deferTo: undefined,
    })
  }

  const value = { ...initial, ...state }
  const pendingUpdate = getUpdatePreview(value, ref)
  const isPendingUpdateLocked =
    (value.scenario === 'scheduled' || value.scenario === 'deferred') &&
    !!pendingUpdate &&
    (!!value.pendingUpdateLocked || isInsideScheduleCutoff(pendingUpdate.time, Date.now()))

  return {
    ...value,
    patch,
    saveSchedule,
    deferUpdate,
    setScheduleChangeMode,
    isPendingUpdateLocked,
    pendingUpdate,
    reset: () => setState(initial),
    setScenario: (scenario: Scenario) =>
      patch({
        scenario,
        deferTo: undefined,
        startedAt: undefined,
        pendingUpdateAt: undefined,
        pendingUpdateLocked: false,
        scheduleChangeMode: 'available',
      }),
  }
}

export function isUpdateInProgress(scenario: Scenario) {
  return scenario === 'running' || scenario === 'emergency'
}

export function getMajorUpgradeState(
  { scenario, access, postgresUpgradeAvailable }: PreviewState,
  hasEligibleMajorUpgrade = false
): MajorUpgradeState {
  if (isUpdateInProgress(scenario)) return 'blocked'
  if (scenario === 'failed' || scenario === 'critical' || access === 'read-only') return 'default'
  return postgresUpgradeAvailable || hasEligibleMajorUpgrade ? 'preferred' : 'default'
}

export function isUpdateScenario(value: string): value is Scenario {
  return Object.hasOwn(scenarios, value)
}

export function formatUpdateTime(value: string) {
  return dayjs.utc(value).format('MMM D, YYYY [at] HH:mm [UTC]')
}

export function formatUpdateWindow(startTime: string, endTime: string) {
  const start = dayjs.utc(startTime)
  const end = dayjs.utc(endTime)
  return start.isSame(end, 'day')
    ? `${start.format('MMM D, YYYY [at] HH:mm')} to ${end.format('HH:mm [UTC]')}`
    : `${formatUpdateTime(startTime)} to ${formatUpdateTime(endTime)}`
}

export function previewWindowEnd(start: string, _access: Access) {
  return dayjs.utc(start).add(180, 'minute').toISOString()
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
  retryAt?: string
  urgent?: boolean
}

const routineTitle = 'Postgres and operating system updates'
const historicalWindow = '2026-11-15T06:00:00Z'

function projectUpdateTime(projectRef: string, windowStart: string) {
  const offset = ((projectRef.charCodeAt(projectRef.length - 1) || 0) % 3) * 10
  return dayjs.utc(windowStart).add(offset, 'minute').toISOString()
}

const postgresMinorUpdate = { from: '15.10', to: '15.12' }
export const previewPostgresMajorUpgrade = { from: postgresMinorUpdate.from, to: '17.12.0.002' }

export function getLatestHistoryRun(
  state: PreviewState,
  projectRef: string
): UpdateHistoryRun | undefined {
  const { scenario } = state
  if (scenario !== 'completed' && scenario !== 'retry' && scenario !== 'failed') return

  const time = state.deferTo ?? projectUpdateTime(projectRef, historicalWindow)
  const start = dayjs.utc(time).add(2, 'minute')
  const completed = scenario === 'completed'
  const retryAt = scenario === 'retry' ? nextWindow(state.schedule, time) : undefined

  return {
    title: routineTitle,
    time,
    status: completed ? 'Completed' : 'Failed',
    scheduledEnd: previewWindowEnd(time, state.access),
    startedAt: start.toISOString(),
    endedAt: start.add(completed ? 10 : 4, 'minute').toISOString(),
    downtime: completed ? '41 seconds' : undefined,
    retryAt,
    description: completed
      ? `Updated Postgres from ${postgresMinorUpdate.from} to ${postgresMinorUpdate.to} and installed operating system security patches.`
      : retryAt
        ? 'The update did not complete. Supabase restored the project to its previous version, and connections recovered.'
        : 'The update did not complete. Connections may still fail while Supabase works to restore the project.',
  }
}

export function getUpdatePreview(
  state: Pick<PreviewState, 'scenario' | 'deferTo' | 'startedAt'> &
    Partial<Pick<PreviewState, 'schedule' | 'pendingUpdateAt'>>,
  projectRef: string
) {
  const { scenario, deferTo, startedAt, pendingUpdateAt } = state
  if (scenario === 'empty' || scenario === 'completed') return null

  const baseTime =
    scenario === 'scheduled' || scenario === 'deferred'
      ? nextWindow(state.schedule ?? defaultSchedule, new Date().toISOString())
      : historicalWindow
  const scheduled = projectUpdateTime(projectRef, baseTime)
  const urgent = scenario === 'critical' || scenario === 'emergency'
  const title = urgent ? 'Infrastructure security patch' : routineTitle
  const status = scenario === 'critical' ? 'Scheduled' : scenarios[scenario]

  let time = deferTo ?? pendingUpdateAt ?? scheduled
  if (scenario === 'running')
    time = startedAt ?? dayjs.utc(scheduled).add(2, 'minute').toISOString()
  if (scenario === 'emergency') time = '2026-11-13T15:00:00Z'
  if ((scenario === 'retry' || scenario === 'deferred') && !deferTo && !pendingUpdateAt) {
    time = nextWindow(state.schedule ?? defaultSchedule, time)
  }

  let description = 'Connections may drop briefly during this update.'
  if (scenario === 'failed')
    description = 'Connections may still fail. Supabase is working to restore the project.'
  if (scenario === 'retry')
    description = 'Supabase restored the project and will retry in the next window.'
  if (scenario === 'emergency')
    description = 'This emergency update is running outside the weekly window.'
  if (scenario === 'deferred') description = 'This update moved to a later weekly window.'

  return {
    title,
    status: scenario === 'scheduled' && deferTo ? 'Deferred' : status,
    time,
    description,
    postgresVersions: urgent ? undefined : postgresMinorUpdate,
  }
}

const exampleHistory: UpdateHistoryRun[] = [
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

const extendedHistory: UpdateHistoryRun[] = [
  {
    title: 'Platform services update',
    status: 'Completed',
    time: '2026-10-25T06:00:00Z',
    scheduledEnd: '2026-10-25T06:30:00Z',
    startedAt: '2026-10-25T06:08:00Z',
    endedAt: '2026-10-25T06:17:00Z',
    description: 'Updated Auth and PostgREST. The database stayed available.',
    downtime: '0 seconds',
  },
  {
    title: 'Critical security patch',
    status: 'Completed',
    time: '2026-10-22T14:00:00Z',
    scheduledEnd: '2026-10-22T14:30:00Z',
    startedAt: '2026-10-22T14:04:00Z',
    endedAt: '2026-10-22T14:13:00Z',
    description: 'Patched OpenSSL outside the weekly window to meet the security deadline.',
    downtime: '1 minute, 12 seconds',
    urgent: true,
  },
  {
    title: 'Postgres upgrade retry',
    status: 'Completed',
    time: '2026-10-18T06:00:00Z',
    scheduledEnd: '2026-10-18T06:30:00Z',
    startedAt: '2026-10-18T06:14:00Z',
    endedAt: '2026-10-18T06:22:00Z',
    description: 'Retried the previous upgrade and moved Postgres from 15.6 to 15.8.',
    downtime: '36 seconds',
  },
  {
    title: 'Postgres upgrade attempt',
    status: 'Failed',
    time: '2026-10-11T06:00:00Z',
    scheduledEnd: '2026-10-11T06:30:00Z',
    startedAt: '2026-10-11T06:10:00Z',
    endedAt: '2026-10-11T06:14:00Z',
    description:
      'The upgrade did not complete. Supabase restored Postgres 15.6 and scheduled a retry.',
    retryAt: '2026-10-18T06:00:00Z',
    downtime: '1 minute, 58 seconds',
  },
  {
    title: 'Supabase software update',
    status: 'Completed',
    time: '2026-10-04T06:00:00Z',
    scheduledEnd: '2026-10-04T06:30:00Z',
    startedAt: '2026-10-04T06:07:00Z',
    endedAt: '2026-10-04T06:15:00Z',
    description: 'Installed the latest platform fixes and restarted project services.',
    downtime: '33 seconds',
  },
  {
    title: 'Host security updates',
    status: 'Completed',
    time: '2026-09-27T06:00:00Z',
    scheduledEnd: '2026-09-27T06:30:00Z',
    startedAt: '2026-09-27T06:13:00Z',
    endedAt: '2026-09-27T06:23:00Z',
    description: 'Applied host security patches without restarting project services.',
    downtime: '0 seconds',
  },
  {
    title: 'Emergency host replacement',
    status: 'Completed',
    time: '2026-09-02T03:41:00Z',
    startedAt: '2026-09-02T03:41:00Z',
    endedAt: '2026-09-02T03:59:00Z',
    description: 'Moved the project to a healthy host after an infrastructure failure.',
    downtime: '4 minutes, 20 seconds',
    urgent: true,
  },
]

export function getUpdateHistory(state: PreviewState, projectRef: string) {
  if (state.history === 'empty') return []
  if (state.history === 'urgent') return extendedHistory.filter((run) => run.urgent)

  const latestRun = getLatestHistoryRun(state, projectRef)
  const history =
    state.history === 'typical' ? [...exampleHistory, ...extendedHistory] : exampleHistory
  return latestRun ? [latestRun, ...history] : history
}
