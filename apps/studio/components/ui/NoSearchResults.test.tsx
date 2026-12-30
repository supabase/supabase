import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'

import { NoSearchResults } from './NoSearchResults'

test.each(['', '   ', undefined])(
  'offers filter guidance without a search term (%s)',
  async (term) => {
    const user = userEvent.setup()
    const reset = vi.fn()

    render(<NoSearchResults searchString={term} onResetFilter={reset} />)

    expect(screen.getByText('Try adjusting your search or filters')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Reset filter' }))
    expect(reset).toHaveBeenCalledOnce()
  }
)

test('keeps the search term and respects a custom description', () => {
  const { rerender } = render(<NoSearchResults searchString="warehouse" />)
  expect(screen.getByText('Your search for “warehouse” did not return any results')).toBeVisible()

  rerender(
    <NoSearchResults searchString="warehouse" description="No roles have active connections" />
  )
  expect(screen.getByText('No roles have active connections')).toBeVisible()
})
