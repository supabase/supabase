import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { NumberEditor } from './NumberEditor'

function editPrice() {
  const props = {
    row: { price: 42 },
    rowIdx: 0,
    column: {
      key: 'price',
      name: 'price',
      idx: 0,
      parent: undefined,
      level: 0,
      width: 100,
      minWidth: 50,
      maxWidth: undefined,
      resizable: false,
      sortable: false,
      draggable: false,
      frozen: false,
      renderCell: () => null,
    },
    onRowChange: vi.fn(),
    onClose: vi.fn(),
  }
  const { rerender } = render(<NumberEditor {...props} />)
  const input = screen.getByRole<HTMLInputElement>('spinbutton', { name: 'price value' })

  return { props, input, rerender }
}

describe('NumberEditor', () => {
  it('restores the original row when a valid prefix becomes an incomplete exponent', () => {
    const { props, input, rerender } = editPrice()
    fireEvent.input(input, { target: { value: '1' } })
    expect(props.onRowChange).toHaveBeenLastCalledWith({ price: '1' })
    rerender(<NumberEditor {...props} row={{ price: '1' }} />)

    // Browsers expose "1e" as an empty value with badInput set. jsdom only exposes the empty value.
    vi.spyOn(input.validity, 'badInput', 'get').mockReturnValue(true)
    fireEvent.input(input, { target: { value: '' } })

    expect(props.onRowChange.mock.lastCall?.[0]).toBe(props.row)
  })

  it('sets the price to null when the user clears the cell', async () => {
    const user = userEvent.setup()
    const { props, input } = editPrice()
    await user.clear(input)

    expect(props.onRowChange).toHaveBeenLastCalledWith({ price: null })
  })
})
