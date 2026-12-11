import { screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { PIPELINE_REGION, PipelineRegionField } from './PipelineRegionField'
import { customRender } from '@/tests/lib/custom-render'

describe('PipelineRegionField', () => {
  test('shows the managed region as read-only information, not a combobox', () => {
    customRender(<PipelineRegionField />)

    expect(screen.getByText('Pipeline region')).toBeInTheDocument()
    expect(screen.getByText(PIPELINE_REGION.displayName)).toBeInTheDocument()
    expect(screen.getByText(PIPELINE_REGION.code)).toBeInTheDocument()
    expect(screen.queryByText(/Pipelines is not yet available/)).not.toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })
})
