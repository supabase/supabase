import { fireEvent, screen, within } from '@testing-library/react'
import DataGrid from 'react-data-grid'
import { expect, it, vi } from 'vitest'

import { SelectEditor } from './SelectEditor'
import { customRender } from '@/tests/lib/custom-render'

async function startEditing(initial: string | null, labels: string[], isNullable = true) {
  const onRowsChange = vi.fn()
  customRender(
    <DataGrid
      rows={[{ id: 1, mood: initial }]}
      columns={[
        {
          key: 'mood',
          name: 'Mood',
          renderEditCell: (props) => (
            <SelectEditor {...props} options={labels} isNullable={isNullable} />
          ),
        },
      ]}
      onRowsChange={onRowsChange}
    />
  )
  fireEvent.doubleClick(await screen.findByRole('gridcell'))
  const trigger = await screen.findByRole('combobox')
  return { trigger, onRowsChange }
}

async function editMood(initial: string | null, labels: string[], isNullable = true) {
  const { trigger, onRowsChange } = await startEditing(initial, labels, isNullable)
  trigger.focus()
  fireEvent.click(trigger)
  return { trigger, listbox: within(await screen.findByRole('listbox')), onRowsChange }
}

it.each([
  { initial: 'happy', displayed: 'happy', option: 'Empty string', expected: '' },
  { initial: '', displayed: 'Empty string', option: 'NULL', expected: null },
  { initial: null, displayed: 'NULL', option: 'null', expected: 'null' },
  {
    initial: '',
    displayed: '""',
    option: '"Empty string"',
    expected: 'Empty string',
    extra: ['Empty string'],
  },
  { initial: 'NULL', displayed: '"NULL"', option: 'NULL', expected: null, extra: ['NULL'] },
])(
  'edits an enum cell from $displayed to $option',
  async ({ initial, displayed, option, expected, extra = [] }) => {
    const { trigger, listbox, onRowsChange } = await editMood(initial, [
      'happy',
      '',
      'null',
      ...extra,
    ])
    expect(trigger).toHaveTextContent(displayed)
    fireEvent.click(listbox.getByRole('option', { name: option }))
    expect(onRowsChange).toHaveBeenCalledExactlyOnceWith(
      [{ id: 1, mood: expected }],
      expect.anything()
    )
  }
)

it('keeps an empty label in a required enum when editing is cancelled', async () => {
  const { listbox, onRowsChange } = await editMood('', ['', 'happy'], false)
  expect(listbox.queryByRole('option', { name: 'NULL' })).toBeNull()
  fireEvent.keyDown(listbox.getByRole('option', { name: 'Empty string' }), { key: 'Escape' })
  expect(screen.queryByRole('listbox')).toBeNull()
  expect(onRowsChange).not.toHaveBeenCalled()
})

it('cancels an enum edit when focus leaves the closed select', async () => {
  const { trigger, onRowsChange } = await startEditing('happy', ['happy', ''])
  fireEvent.blur(trigger)
  expect(screen.queryByRole('combobox')).toBeNull()
  expect(onRowsChange).not.toHaveBeenCalled()
})
