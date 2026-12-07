import type { FairUseStatus, FairUseState, MeterCatalog } from './usage-insights.types'

const GB = 1_000_000_000

/** The quota behind each violation the platform reports. Violations without a meter are skipped. */
const VIOLATION_METERS: Record<string, { meter: string; sku: string | null }> = {
  exceed_db_size_quota: { meter: 'db_size', sku: null },
  exceed_egress_quota: { meter: 'egress', sku: 'uncached' },
  exceed_cached_egress_quota: { meter: 'egress', sku: 'cached' },
  exceed_edge_functions_invocations_quota: { meter: 'function_invocations', sku: null },
  exceed_monthly_active_users_quota: { meter: 'auth_mau', sku: null },
  exceed_realtime_connection_count_quota: { meter: 'realtime_peak_connections', sku: null },
  exceed_realtime_message_count_quota: { meter: 'realtime_messages', sku: null },
  exceed_storage_size_quota: { meter: 'storage_size', sku: null },
  exceed_log_query_quota: { meter: 'logs_queried', sku: null },
}

const STATES: Record<string, FairUseState> = {
  grace_period: 'grace_period',
  grace_period_over: 'watch_period',
  restricted: 'restricted',
}

interface OrganizationRestriction {
  restriction_status: 'grace_period' | 'grace_period_over' | 'restricted' | null
  restriction_data: {
    billing_period_end?: string
    grace_period_end?: string
    report_date?: string
    violations?: string[]
    violation_data?: { [violation: string]: { current: number; limit: number } }
  } | null
}

/**
 * The fair-use process of an organization, read from its restriction status.
 * TODO(usage-insights): the platform doesn't report when the watch period ends or when a
 * restriction started, so those are left out.
 */
export function toFairUseStatus(
  organization: OrganizationRestriction,
  catalog: MeterCatalog
): FairUseStatus {
  const state = organization.restriction_status ? STATES[organization.restriction_status] : null
  const data = organization.restriction_data
  if (!state || !data) {
    return {
      state: 'within_quota',
      trigger: null,
      grace_period: null,
      watch_period: null,
      restriction: null,
      check_cadence: 'daily',
    }
  }

  const violation = data.violations?.find((name) => VIOLATION_METERS[name])
  const target = violation ? VIOLATION_METERS[violation] : null
  const meter = target ? catalog[target.meter] : undefined
  const limit = violation ? data.violation_data?.[violation]?.limit : undefined
  const reportedAt = data.report_date ?? data.grace_period_end

  return {
    state,
    trigger:
      target && meter && limit !== undefined && reportedAt
        ? {
            meter: target.meter,
            sku: target.sku,
            quota: meter.unit === 'byte' ? limit * GB : limit,
            exceeded_at: reportedAt,
          }
        : null,
    grace_period:
      reportedAt && data.grace_period_end
        ? { start: reportedAt, end: data.grace_period_end }
        : null,
    watch_period: data.grace_period_end ? { start: data.grace_period_end, end: null } : null,
    restriction:
      state === 'restricted' && data.grace_period_end && data.billing_period_end
        ? { start: data.grace_period_end, end: data.billing_period_end }
        : null,
    check_cadence: 'daily',
  }
}
