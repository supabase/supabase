import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ChartConfig, type ChartConfig as ChartConfigType } from './ChartConfig'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

const sampleResults = {
  rows: [
    { day: '2026-01-01', count: 10, total: 25 },
    { day: '2026-01-02', count: 15, total: 40 },
  ],
}

const defaultConfig: ChartConfigType = {
  type: 'bar',
  cumulative: false,
  xKey: '',
  yKey: '',
}

const mockProjectDetail = () =>
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref',
    response: {
      id: 1,
      ref: 'default',
      organization_id: 1,
      name: 'Test Project',
      status: 'ACTIVE_HEALTHY',
      cloud_provider: 'AWS',
      region: 'us-east-1',
      db_host: 'db.default.supabase.co',
      restUrl: 'https://default.supabase.co/rest/v1/',
      inserted_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
      subscription_id: 'sub_123',
      is_branch_enabled: false,
      is_physical_backups_enabled: false,
      high_availability: false,
      integration_source: null,
      connectionString: 'postgresql://postgres@localhost:5432/postgres',
      is_hibernating: false,
    },
  })

describe('ChartConfig accessibility', () => {
  beforeEach(() => {
    window.localStorage.clear()
    mockProjectDetail()
  })

  it('exposes an accessible dismiss button without a duplicate tooltip description', async () => {
    const user = userEvent.setup()
    customRender(
      <ChartConfig results={sampleResults} config={defaultConfig} onConfigChange={vi.fn()} />
    )

    const dismissButton = screen.getByRole('button', { name: 'Dismiss' })
    expect(dismissButton).toHaveAttribute('type', 'button')
    expect(dismissButton).toHaveAttribute('tabindex', '0')
    expect(dismissButton).not.toHaveAttribute('aria-describedby')
    expect(dismissButton.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')

    fireEvent.focus(dismissButton)
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Dismiss')
    expect(dismissButton).not.toHaveAttribute('aria-describedby')

    await user.hover(dismissButton)
    expect(dismissButton).not.toHaveAttribute('aria-describedby')

    await user.click(dismissButton)
    expect(screen.queryByText('Add this chart to custom reports')).not.toBeInTheDocument()
  })

  it('associates X Axis and Y Axis labels with their select triggers', async () => {
    const onConfigChange = vi.fn()
    customRender(
      <ChartConfig results={sampleResults} config={defaultConfig} onConfigChange={onConfigChange} />
    )

    const xAxisTrigger = screen.getByRole('combobox', { name: 'X Axis' })
    const yAxisTrigger = screen.getByRole('combobox', { name: 'Y Axis' })

    expect(screen.getByLabelText('X Axis')).toBe(xAxisTrigger)
    expect(screen.getByLabelText('Y Axis')).toBe(yAxisTrigger)

    fireEvent.click(xAxisTrigger)
    fireEvent.click(within(await screen.findByRole('listbox')).getByRole('option', { name: 'day' }))
    expect(onConfigChange).toHaveBeenCalledWith({ ...defaultConfig, xKey: 'day' })

    fireEvent.click(yAxisTrigger)
    fireEvent.click(
      within(await screen.findByRole('listbox')).getByRole('option', { name: 'count' })
    )
    expect(onConfigChange).toHaveBeenCalledWith({ ...defaultConfig, yKey: 'count' })
  })

  it('assigns unique axis label and select IDs across multiple instances', () => {
    customRender(
      <>
        <ChartConfig results={sampleResults} config={defaultConfig} onConfigChange={vi.fn()} />
        <ChartConfig results={sampleResults} config={defaultConfig} onConfigChange={vi.fn()} />
      </>
    )

    const xTriggers = screen.getAllByRole('combobox', { name: 'X Axis' })
    const yTriggers = screen.getAllByRole('combobox', { name: 'Y Axis' })

    expect(xTriggers).toHaveLength(2)
    expect(yTriggers).toHaveLength(2)

    const ids = [...xTriggers, ...yTriggers].map((el) => el.getAttribute('id'))
    expect(ids.every(Boolean)).toBe(true)
    expect(new Set(ids).size).toBe(4)
  })
})
