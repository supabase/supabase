import { useSyncExternalStore } from 'react'

import type { StatusPageResponse } from './status-page.schema'

/**
 * Dev toolbar mock for the status page. While a scenario is set, the status page
 * query returns mock data instead of calling the API, so the header badge and the
 * global status banner can be checked in every state.
 */

export const STATUS_PAGE_MOCK_SCENARIOS = [
  { value: 'operational', label: 'Operational' },
  { value: 'incident', label: 'Incident' },
  { value: 'multiple-incidents', label: 'Multiple incidents' },
  { value: 'maintenance', label: 'Maintenance in progress' },
  { value: 'upcoming-maintenance', label: 'Upcoming maintenance' },
  { value: 'emergency-override', label: 'Emergency override' },
  { value: 'error', label: 'Status page unavailable' },
] as const

export type StatusPageMockScenario = (typeof STATUS_PAGE_MOCK_SCENARIOS)[number]['value']

const STORAGE_KEY = 'devToolbar:statusPageMock'
const CHANGE_EVENT = 'devToolbar:statusPageMock:change'

// Literal env reads so production builds drop the mock entirely.
const IS_ENABLED =
  process.env.NEXT_PUBLIC_ENVIRONMENT === 'local' ||
  process.env.NEXT_PUBLIC_ENVIRONMENT === 'staging'

function isScenario(value: string | null): value is StatusPageMockScenario {
  return STATUS_PAGE_MOCK_SCENARIOS.some((scenario) => scenario.value === value)
}

export function getStatusPageMock(): StatusPageMockScenario | null {
  if (!IS_ENABLED || typeof window === 'undefined') return null
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    return isScenario(value) ? value : null
  } catch {
    return null
  }
}

export function setStatusPageMock(scenario: StatusPageMockScenario | null) {
  if (!IS_ENABLED || typeof window === 'undefined') return
  if (scenario === null) {
    window.localStorage.removeItem(STORAGE_KEY)
  } else {
    window.localStorage.setItem(STORAGE_KEY, scenario)
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

function subscribe(onChange: () => void) {
  if (!IS_ENABLED) return () => {}
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

export function useStatusPageMock(): StatusPageMockScenario | null {
  return useSyncExternalStore(subscribe, getStatusPageMock, () => null)
}

function minutesFromNow(minutes: number): string {
  return new Date(Date.now() + minutes * 60_000).toISOString()
}

function mockIncident(id: string, name: string, impact: 'partial_outage' | 'full_outage') {
  return {
    id,
    name,
    url: `https://status.supabase.com/incidents/${id}`,
    last_update_at: minutesFromNow(-10),
    last_update_message: null,
    affected_components: [],
    status: 'investigating' as const,
    current_worst_impact: impact,
    visible: true,
    show_banner: true,
  }
}

/**
 * Builds the API response for a scenario. Items have no affected components, so they
 * are global and apply to every signed-in user with at least one project.
 * `emergency-override` returns an empty page: the override itself is applied by
 * `useEmergencyIncidentOverride`.
 */
export function buildStatusPageMock(scenario: StatusPageMockScenario): StatusPageResponse {
  const page: StatusPageResponse = {
    page_title: 'Supabase status (mock)',
    page_url: 'https://status.supabase.com/',
    ongoing_incidents: [],
    in_progress_maintenances: [],
    scheduled_maintenances: [],
  }

  switch (scenario) {
    case 'incident':
      return {
        ...page,
        ongoing_incidents: [
          mockIncident('mock-inc-1', 'Elevated API error rates', 'partial_outage'),
        ],
      }
    case 'multiple-incidents':
      return {
        ...page,
        ongoing_incidents: [
          mockIncident('mock-inc-1', 'Elevated API error rates', 'partial_outage'),
          mockIncident('mock-inc-2', 'Dashboard login failures', 'full_outage'),
        ],
      }
    case 'maintenance':
      return {
        ...page,
        in_progress_maintenances: [
          {
            id: 'mock-maint-1',
            name: 'Database infrastructure upgrade',
            url: 'https://status.supabase.com/incidents/mock-maint-1',
            last_update_at: minutesFromNow(-30),
            last_update_message: null,
            affected_components: [],
            status: 'maintenance_in_progress',
            started_at: minutesFromNow(-30),
            scheduled_end_at: minutesFromNow(90),
            visible: true,
            show_banner: true,
          },
        ],
      }
    case 'upcoming-maintenance':
      return {
        ...page,
        scheduled_maintenances: [
          {
            id: 'mock-upcoming-1',
            name: 'Network upgrade',
            url: 'https://status.supabase.com/incidents/mock-upcoming-1',
            last_update_at: minutesFromNow(-60),
            last_update_message: null,
            affected_components: [],
            status: 'maintenance_scheduled',
            starts_at: minutesFromNow(24 * 60),
            ends_at: minutesFromNow(26 * 60),
            visible: true,
            show_banner: true,
            banner_lead_days: null,
          },
        ],
      }
    default:
      return page
  }
}
