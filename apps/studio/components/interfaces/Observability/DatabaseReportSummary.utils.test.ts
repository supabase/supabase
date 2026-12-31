import { describe, expect, it } from 'vitest'

import { getDatabaseReportSummary } from './DatabaseReportSummary.utils'
import type { InfraMonitoringSeriesMetadata } from '@/data/analytics/infra-monitoring-query'

const metadata = (totalAverage: number): InfraMonitoringSeriesMetadata => ({
  totalAverage,
  total: 0,
  yAxisLimit: 0,
  format: '',
})

describe('getDatabaseReportSummary', () => {
  it('distinguishes usage from capacity and shows peak rather than average connections', () => {
    const current = {
      avg_cpu_usage: '18',
      ram_usage_used: '250',
      ram_usage_total: '1000',
      ram_usage_cache_and_buffers: '500',
      ram_usage_swap: '100',
      disk_fs_used_system: '100',
      disk_fs_used_wal: '50',
      pg_database_size: '250',
      disk_fs_size: '1000',
    }
    const series = Object.fromEntries(
      Object.entries({ ...current, pg_stat_database_num_backends: '7' }).map(
        ([attribute, value]) => [attribute, metadata(Number(value))]
      )
    )

    expect(
      getDatabaseReportSummary({
        series,
        data: [
          {
            period_start: '2026-12-08T07:00:00Z',
            values: { ...current, pg_stat_database_num_backends: '9' },
          },
          {
            period_start: '2026-12-08T07:05:00Z',
            values: { ...current, pg_stat_database_num_backends: '5' },
          },
        ],
      })
    ).toEqual({ cpu: 18, memory: 25, disk: 40, connections: 9 })
  })

  it('keeps real zero values without converting absent or failed readings to zero', () => {
    expect(
      getDatabaseReportSummary({
        series: {
          avg_cpu_usage: metadata(0),
          ram_usage_used: metadata(0),
          ram_usage_total: metadata(0),
          disk_fs_used_system: metadata(1),
          disk_fs_used_wal: metadata(1),
          pg_database_size: metadata(1),
          disk_fs_size: metadata(100),
          pg_stat_database_num_backends: metadata(0),
        },
        errors: { disk_fs_used_wal: { message: 'Unavailable' } },
        data: [
          {
            period_start: '2026-12-08T07:00:00Z',
            values: {
              avg_cpu_usage: '0',
              ram_usage_used: ' ',
              ram_usage_total: '0',
              disk_fs_used_system: '1',
              disk_fs_used_wal: '1',
              pg_database_size: '1',
              disk_fs_size: '100',
            },
          },
        ],
      })
    ).toEqual({ cpu: 0, memory: undefined, disk: undefined, connections: undefined })
  })
})

describe('undo log disk accounting', () => {
  const values = {
    disk_fs_used_system: '100',
    disk_fs_used_wal: '50',
    pg_database_size: '250',
    disk_fs_size: '1000',
  }
  const series = Object.fromEntries(
    Object.entries(values).map(([attribute, value]) => [attribute, metadata(Number(value))])
  )

  it('adds undo once across the selected period, including history before export began', () => {
    const response = {
      series: { ...series, orioledb_undo_size: metadata(100) },
      data: [
        { period_start: '2026-12-08T07:00:00Z', values },
        { period_start: '2026-12-08T07:05:00Z', values: { ...values, orioledb_undo_size: '100' } },
        { period_start: '2026-12-08T07:10:00Z', values: { avg_cpu_usage: '20' } },
      ],
    }
    expect(getDatabaseReportSummary(response, true).disk).toBe(45)
    expect(getDatabaseReportSummary(response).disk).toBe(40)
  })

  it('keeps disk usage available before undo export and distinguishes an explicit failure', () => {
    const response = { series, data: [{ period_start: '2026-12-08T07:00:00Z', values }] }
    expect(getDatabaseReportSummary(response, true).disk).toBe(40)
    expect(
      getDatabaseReportSummary(
        { ...response, errors: { orioledb_undo_size: { message: 'Unavailable' } } },
        true
      ).disk
    ).toBeUndefined()
  })
})
