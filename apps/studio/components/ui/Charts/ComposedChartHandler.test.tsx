import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => vi.fn(),
}))

vi.mock('common', () => ({
  useParams: () => ({ ref: 'default' }),
}))

vi.mock('@/state/database-selector', () => ({
  useDatabaseSelectorStateSnapshot: () => ({ selectedDatabaseId: undefined }),
}))

const { useInfraMonitoringQueriesMock } = vi.hoisted(() => ({
  useInfraMonitoringQueriesMock: vi.fn(() => []),
}))

vi.mock('@/data/analytics/infra-monitoring-queries', () => ({
  useInfraMonitoringQueries: useInfraMonitoringQueriesMock,
}))

vi.mock('@/data/analytics/project-daily-stats-queries', () => ({
  useProjectDailyStatsQueries: () => [],
}))

vi.mock('./useChartHighlight', () => ({
  useChartHighlight: () => undefined,
}))

vi.mock('./ComposedChart', () => ({
  ComposedChart: () => <div data-testid="composed-chart" />,
}))

import { LazyComposedChartHandler } from './ComposedChartHandler'

const baseProps = {
  id: 'disk-throughput',
  label: 'Disk throughput',
  startDate: '2026-01-01',
  endDate: '2026-01-02',
  interval: '1m',
  attributes: [
    {
      attribute: 'disk_bytes_read',
      provider: 'infra-monitoring' as const,
      label: 'Read throughput',
      enabled: true,
    },
  ],
}

beforeEach(() => {
  useInfraMonitoringQueriesMock.mockReturnValue([])

  class MockIntersectionObserver {
    constructor(_callback: IntersectionObserverCallback) {}
    observe() {}
    disconnect() {}
    unobserve() {}
  }

  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
})

describe('ComposedChartHandler', () => {
  it('uses a full-height wrapper so chart cards can align in grid rows', () => {
    render(<LazyComposedChartHandler {...baseProps} isLoading data={[]} />)

    const wrapper = screen
      .getByText('Loading data for Disk throughput')
      .closest('[id="disk-throughput"]')
    expect(wrapper).toHaveClass('h-full')
    expect(wrapper).toHaveClass('flex')
    expect(wrapper).toHaveClass('flex-col')
  })

  it('uses the same min-height card shell for loading and no-data states', () => {
    const { rerender, container } = render(
      <LazyComposedChartHandler {...baseProps} isLoading data={[]} />
    )

    const loadingCard = screen
      .getByText('Loading data for Disk throughput')
      .closest('.min-h-\\[280px\\]')
    expect(loadingCard).toHaveClass('flex-1')

    useInfraMonitoringQueriesMock.mockReturnValue([{ isLoading: false, data: undefined }])
    rerender(<LazyComposedChartHandler {...baseProps} isLoading={false} />)

    const noDataCard = screen
      .getByText('Unable to load data for Disk throughput')
      .closest('.min-h-\\[280px\\]')
    expect(noDataCard).toHaveClass('flex-1')
    expect(noDataCard).toHaveClass('border-dashed')
    expect(container.querySelector('[data-testid="composed-chart"]')).toBeNull()
  })
})
