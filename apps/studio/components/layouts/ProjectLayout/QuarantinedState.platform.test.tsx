import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { QuarantinedState } from './QuarantinedState'
import { customRender } from '@/tests/lib/custom-render'

describe('QuarantinedState', () => {
  it('sends support requests to the security team with the project ref', () => {
    customRender(<QuarantinedState projectRef="default" projectName="Project 1" />)

    expect(screen.getByRole('link', { name: 'Contact Supabase security' })).toHaveAttribute(
      'href',
      'mailto:security@supabase.io?subject=Quarantined%20project%3A%20default'
    )
  })
})
