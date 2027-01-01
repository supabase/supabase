import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { TimeEditor, TimeWithTimezoneEditor } from './TimeEditor'

function timeCell(value: string | null) {
  return {
    row: { starts_at: value },
    rowIdx: 0,
    column: {
      key: 'starts_at',
      name: 'starts_at',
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
}

describe('TimeWithTimezoneEditor', () => {
  it.each([
    ['09:15:23+02', '09:15:23', '11:27:45', '11:27:45+02'],
    ['09:15:23-03:30', '09:15:23', '11:27:45', '11:27:45-03:30'],
    ['09:15:23.123456+05:45', '09:15:23', '11:27', '11:27:00.123456+05:45'],
    [null, '', '11:27:45', '11:27:45'],
  ] as const)('edits %s without changing the UTC offset', (value, displayed, next, expected) => {
    const props = timeCell(value)
    render(<TimeWithTimezoneEditor {...props} />)

    const input = screen.getByDisplayValue(displayed)
    fireEvent.change(input, { target: { value: next } })

    expect(props.onRowChange).toHaveBeenCalledWith({ starts_at: expected })
  })

  it('keeps the original offset when the user clears and retypes the time', () => {
    const props = timeCell('09:15:23+05:45')
    const { rerender } = render(<TimeWithTimezoneEditor {...props} />)

    fireEvent.change(screen.getByDisplayValue('09:15:23'), { target: { value: '' } })
    expect(props.onRowChange).toHaveBeenLastCalledWith({ starts_at: null })
    rerender(<TimeWithTimezoneEditor {...props} row={{ starts_at: null }} />)

    fireEvent.change(screen.getByDisplayValue(''), { target: { value: '11:27:45' } })
    expect(props.onRowChange).toHaveBeenLastCalledWith({ starts_at: '11:27:45+05:45' })
  })
})

describe('TimeEditor', () => {
  it('returns a plain time without adding an offset', () => {
    const props = timeCell('09:15:23')
    render(<TimeEditor {...props} />)

    fireEvent.change(screen.getByDisplayValue('09:15:23'), { target: { value: '11:27:45' } })

    expect(props.onRowChange).toHaveBeenCalledWith({ starts_at: '11:27:45' })
  })
})
