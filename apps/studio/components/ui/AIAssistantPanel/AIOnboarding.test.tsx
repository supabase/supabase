import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { AIOnboarding } from './AIOnboarding'
import { customRender } from '@/tests/lib/custom-render'

describe('AIOnboarding', () => {
  it('offers project suggestions by default', () => {
    customRender(
      <AIOnboarding onValueChange={() => {}}>
        <div />
      </AIOnboarding>
    )

    expect(screen.getByRole('heading', { name: 'Chat with your project' })).toBeInTheDocument()
    expect(screen.getByText('Set up RLS policies')).toBeInTheDocument()
  })

  it('offers organization suggestions that a chat without a project can answer', () => {
    customRender(
      <AIOnboarding isOrgScope onValueChange={() => {}}>
        <div />
      </AIOnboarding>
    )

    expect(
      screen.getByRole('heading', { name: 'Chat about your organization' })
    ).toBeInTheDocument()
    expect(screen.getByText('How egress is billed')).toBeInTheDocument()
    expect(screen.queryByText('Set up RLS policies')).not.toBeInTheDocument()
  })
})
