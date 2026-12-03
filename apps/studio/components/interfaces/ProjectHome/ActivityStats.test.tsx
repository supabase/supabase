import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { BranchStatValue } from './ActivityStats'

describe('BranchStatValue', () => {
  it('shows branches as unavailable for project types without branching, even before branch data loads', () => {
    render(
      <BranchStatValue
        currentBranch={undefined}
        isDefaultProject
        isError={false}
        isUnavailable
        isLoading
        latestNonDefaultBranch={undefined}
      />
    )

    expect(screen.getByText('Unavailable')).toBeInTheDocument()
    expect(screen.queryByText('No branches')).not.toBeInTheDocument()
  })
})
