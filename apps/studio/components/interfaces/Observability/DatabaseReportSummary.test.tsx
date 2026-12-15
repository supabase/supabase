import { screen } from '@testing-library/react'
import { expect, it } from 'vitest'

import { DatabaseReportSummary } from './DatabaseReportSummary'
import { customRender } from '@/tests/lib/custom-render'

it('distinguishes a failed disk attribute from empty metrics and a genuine zero', () => {
  customRender(
    <DatabaseReportSummary
      isLoading={false}
      isError={false}
      data={{
        series: { avg_cpu_usage: { totalAverage: 0, total: 0, yAxisLimit: 100, format: '%' } },
        data: [{ period_start: '2026-11-01', values: { avg_cpu_usage: '0' } }],
        errors: { disk_fs_used_wal: { message: 'Unavailable' } },
      }}
    />
  )
  expect(screen.getByText('0%')).toBeVisible()
  expect(screen.getByText('Unable to load')).toBeVisible()
  expect(screen.getAllByText('No data')).toHaveLength(2)
})
