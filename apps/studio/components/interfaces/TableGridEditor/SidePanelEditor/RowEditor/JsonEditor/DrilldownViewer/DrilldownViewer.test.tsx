import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { DrilldownViewer } from './DrilldownViewer'

const openRepeatedPath = async () => {
  const user = userEvent.setup()
  const jsonData = {
    node: { label: 'outer', parent: { node: { label: 'inner', children: { count: 1 } } } },
  }
  const onSubmit = vi.fn()
  render(
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      <DrilldownViewer jsonData={jsonData} />
    </form>
  )

  await user.click(screen.getByText('node'))
  await user.click(screen.getByText('parent'))
  // The first occurrence is the breadcrumb. The second is the key in the right pane.
  await user.click(screen.getAllByText('node')[1])

  return { user, onSubmit }
}

describe('DrilldownViewer', () => {
  it('returns to the selected occurrence of a repeated key', async () => {
    const { user } = await openRepeatedPath()
    await user.click(screen.getByText('children'))
    await user.click(screen.getAllByText('node')[1])

    expect(screen.getByText('"inner"')).toBeInTheDocument()
    expect(screen.queryByText('"outer"')).not.toBeInTheDocument()
    expect(screen.queryByText('count:')).not.toBeInTheDocument()
  })

  it('keeps an ancestor selectable when it shares the current key', async () => {
    const { user } = await openRepeatedPath()
    await user.click(screen.getAllByText('node')[0])

    expect(screen.getByText('"outer"')).toBeInTheDocument()
    expect(screen.queryByText('"inner"')).not.toBeInTheDocument()
  })

  it('navigates with Enter and Space without submitting the surrounding form', async () => {
    const { user, onSubmit } = await openRepeatedPath()
    screen.getByRole('button', { name: 'node' }).focus()
    await user.keyboard('{Enter}')
    expect(screen.getByText('"outer"')).toBeInTheDocument()

    screen.getByRole('button', { name: 'Back to JSON root' }).focus()
    await user.keyboard(' ')
    expect(screen.queryByText('"outer"')).not.toBeInTheDocument()
    expect(screen.getByText('No data available')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
