import { describe, expect, it } from 'vitest'

import { deriveSystemStatus } from './SystemStatus.utils'
import type {
  IncidentItem,
  MaintenanceItem,
  UpcomingMaintenanceItem,
} from '@/components/layouts/AppLayout/StatusBanner.utils'
import type { UserRegionContext } from '@/lib/status-page/status-page.utils'

const USER: UserRegionContext = {
  hasProjects: true,
  regions: new Set(['us-east-1']),
  isComplete: true,
}

const BASE = {
  url: 'https://status.example.com/incidents/x',
  lastUpdateAt: '2026-01-01T00:00:00Z',
  lastUpdateMessage: null,
  components: [],
  scope: { type: 'global' as const },
  projectCreationScope: null,
  isProjectCreationOnly: false,
  showBanner: true,
}

function makeIncident(overrides: Partial<IncidentItem> = {}): IncidentItem {
  return {
    ...BASE,
    id: 'inc-1',
    name: 'Elevated errors',
    kind: 'incident',
    status: 'investigating',
    impact: 'partial_outage',
    ...overrides,
  }
}

function makeMaintenance(overrides: Partial<MaintenanceItem> = {}): MaintenanceItem {
  return {
    ...BASE,
    id: 'maint-1',
    name: 'Database maintenance',
    kind: 'maintenance',
    startedAt: '2026-01-01T00:00:00Z',
    scheduledEndAt: null,
    ...overrides,
  }
}

function makeUpcoming(): UpcomingMaintenanceItem {
  return {
    ...BASE,
    id: 'up-1',
    name: 'Upcoming maintenance',
    kind: 'upcoming_maintenance',
    startsAt: '2026-01-02T00:00:00Z',
    endsAt: '2026-01-02T02:00:00Z',
    leadDays: 7,
  }
}

describe('deriveSystemStatus', () => {
  it('is operational when only upcoming maintenance is scheduled', () => {
    expect(deriveSystemStatus({ items: [makeUpcoming()], user: USER })).toEqual({
      kind: 'operational',
    })
  })

  it('reports incidents over in-progress maintenance, highest impact first', () => {
    const minor = makeIncident({ id: 'minor', impact: 'degraded_performance' })
    const major = makeIncident({ id: 'major', impact: 'full_outage' })

    const status = deriveSystemStatus({ items: [makeMaintenance(), minor, major], user: USER })

    expect(status).toEqual({ kind: 'incident', incidents: [major, minor] })
  })

  it('still counts items whose banner is hidden on the status page', () => {
    const maintenance = makeMaintenance({ showBanner: false })
    expect(deriveSystemStatus({ items: [maintenance], user: USER })).toEqual({
      kind: 'maintenance',
      maintenances: [maintenance],
    })
  })

  it('ignores incidents outside the user’s regions and Project Creation-only incidents', () => {
    const otherRegion = makeIncident({ scope: { type: 'regions', regions: ['eu-west-2'] } })
    const creationOnly = makeIncident({ id: 'inc-2', isProjectCreationOnly: true })

    expect(deriveSystemStatus({ items: [otherRegion, creationOnly], user: USER })).toEqual({
      kind: 'operational',
    })
  })
})
