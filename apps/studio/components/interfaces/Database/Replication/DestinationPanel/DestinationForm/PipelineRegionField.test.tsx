import { screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { PIPELINE_REGION, PipelineRegionField, PipelineRegionReadonly } from './PipelineRegionField'
import { customRender } from '@/tests/lib/custom-render'

describe('PipelineRegionField', () => {
  test('shows the managed region as read-only information, not a combobox', () => {
    customRender(<PipelineRegionField destinationType="BigQuery" />)

    expect(screen.getByText('Pipeline region')).toBeInTheDocument()
    expect(screen.getByText(PIPELINE_REGION.displayName)).toBeInTheDocument()
    expect(screen.getByText(PIPELINE_REGION.code)).toBeInTheDocument()
    expect(screen.queryByText(/Pipelines are not yet available/)).not.toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })
})

test('reuses the region display without a form label or description', () => {
  customRender(<PipelineRegionReadonly className="w-full" />)
  expect(screen.getByText(PIPELINE_REGION.displayName)).toBeInTheDocument()
  expect(screen.getByText(PIPELINE_REGION.code)).toBeInTheDocument()
  expect(screen.queryByText('Pipeline region')).not.toBeInTheDocument()
  expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  expect(screen.getByText(PIPELINE_REGION.code).parentElement).toHaveClass('w-full')
})
