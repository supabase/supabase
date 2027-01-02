import { screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'

import { DatabaseReportSummary } from './DatabaseReportSummary'
import { customRender } from '@/tests/lib/custom-render'

it.each(['disk_fs_used_wal', 'orioledb_undo_size'] as const)(
  'distinguishes failed %s from empty metrics and a genuine zero',
  (attribute) => {
    customRender(
      <DatabaseReportSummary
        isLoading={false}
        isError={false}
        includeUndoLogSize={attribute === 'orioledb_undo_size'}
        data={{
          series: { avg_cpu_usage: { totalAverage: 0, total: 0, yAxisLimit: 100, format: '%' } },
          data: [{ period_start: '2026-11-01', values: { avg_cpu_usage: '0' } }],
          errors: { [attribute]: { message: 'Unavailable' } },
        }}
      />
    )
    const card = (name: string) => within(screen.getByRole('group', { name }))
    expect(card('Average CPU usage').getByText('0%')).toBeVisible()
    expect(card('Average disk usage').getByText('Unable to load')).toBeVisible()
    expect(card('Average RAM used').getByText('No data')).toBeVisible()
    expect(card('Peak database connections').getByText('No data')).toBeVisible()
  }
)
