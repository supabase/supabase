import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

import { ErrorDisplay } from './ErrorDisplay'

it('labels each alert with its own title', () => {
  render(
    <>
      <ErrorDisplay title="Tables unavailable" errorMessage="Connection timed out" />
      <ErrorDisplay title="Logs unavailable" errorMessage="Access denied" />
    </>
  )

  expect(screen.getByRole('alert', { name: 'Tables unavailable' })).toBeVisible()
  expect(screen.getByRole('alert', { name: 'Logs unavailable' })).toBeVisible()
})
