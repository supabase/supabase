import type { PGTable } from '@supabase/pg-meta'
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent, { PointerEventsCheckLevel, type UserEvent } from '@testing-library/user-event'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { SpreadsheetImport } from './SpreadsheetImport'
import { parseSpreadsheet } from './SpreadsheetImport.utils'
import { customRender } from '@/tests/lib/custom-render'

mockAnimationsApi()

const table = {
  id: 1,
  schema: 'public',
  name: 'notes',
  columns: [{ name: 'id' }, { name: 'note' }],
} as unknown as PGTable

const CSV = 'id,note,extra\n1,,omit'

async function uploadCsv(user: UserEvent, csv: string) {
  const input = document.querySelector<HTMLInputElement>('input[type="file"]')
  await user.upload(input!, new File([csv], 'notes.csv', { type: 'text/csv' }))
}

async function pasteCsv(user: UserEvent, csv: string) {
  await user.click(screen.getByRole('tab', { name: 'Paste text' }))
  fireEvent.change(screen.getByRole('textbox'), { target: { value: csv } })
}

const getColumnToggle = (header: string) => screen.getByLabelText(`Toggle column ${header}`)

const openConfiguration = async (user: UserEvent) =>
  user.click(await screen.findByLabelText('Toggle import configuration'))

const openEmptyCellOptions = async (user: UserEvent) =>
  user.click(screen.getAllByRole('combobox').at(-1)!)

// The blank note stops showing as NULL once the data is parsed with the new setting
const waitForRefresh = () =>
  waitFor(() => expect(screen.queryByText('NULL')).not.toBeInTheDocument())

describe.each([
  { source: 'an uploaded file', loadCsv: uploadCsv },
  { source: 'pasted text', loadCsv: pasteCsv },
])('SpreadsheetImport column selection with $source', ({ loadCsv }) => {
  const saveContent = vi.fn()

  beforeEach(() => {
    // The preview grid only renders cells that fit its size, which is 0 in jsdom
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(800)
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(400)

    customRender(
      <SpreadsheetImport
        visible
        selectedTable={table}
        saveContent={saveContent}
        closePanel={vi.fn()}
      />
    )
  })

  afterEach(() => {
    saveContent.mockReset()
    vi.restoreAllMocks()
  })

  it('keeps excluded columns when the empty cell setting changes', async () => {
    const user = userEvent.setup({ pointerEventsCheck: PointerEventsCheckLevel.Never })
    await loadCsv(user, CSV)
    await openConfiguration(user)
    await user.click(getColumnToggle('extra'))
    expect(screen.getByText('NULL')).toBeInTheDocument()

    await openEmptyCellOptions(user)
    await user.click(within(screen.getByRole('listbox')).getByText('note'))
    await waitForRefresh()

    expect(getColumnToggle('extra')).toHaveAttribute('aria-pressed', 'false')
    expect(screen.queryByText('Data incompatible')).not.toBeInTheDocument()

    await user.click(screen.getByText('Import data'))
    expect(saveContent).toHaveBeenCalledWith(
      expect.objectContaining({
        selectedHeaders: ['id', 'note'],
        emptyStringAsNullHeaders: ['id'],
        rows: [{ id: '1', note: '', extra: 'omit' }],
      })
    )
  })

  it('keeps a column excluded while the empty cell setting is being applied', async () => {
    const user = userEvent.setup({ pointerEventsCheck: PointerEventsCheckLevel.Never })
    await loadCsv(user, CSV)
    await openConfiguration(user)
    await openEmptyCellOptions(user)

    fireEvent.click(within(screen.getByRole('listbox')).getByText('note'))
    fireEvent.click(getColumnToggle('extra'))
    await waitForRefresh()

    await user.click(screen.getByText('Import data'))
    expect(saveContent).toHaveBeenCalledWith(
      expect.objectContaining({
        selectedHeaders: ['id', 'note'],
        emptyStringAsNullHeaders: ['id'],
      })
    )
  })

  // Excluding a column also removes it from the NULL setting, and including it again doesn't
  // add it back, so its empty cells should no longer be NULL
  it.each([
    { timing: 'after the data is parsed', changeSetting: () => {} },
    {
      timing: 'while the empty cell setting is being applied',
      changeSetting: () => fireEvent.click(within(screen.getByRole('listbox')).getByText('id')),
    },
  ])(
    'stops converting a column that is excluded and included again $timing',
    async ({ changeSetting }) => {
      const user = userEvent.setup({ pointerEventsCheck: PointerEventsCheckLevel.Never })
      await loadCsv(user, CSV)
      await openConfiguration(user)
      await openEmptyCellOptions(user)

      changeSetting()
      fireEvent.click(getColumnToggle('note'))
      fireEvent.click(getColumnToggle('note'))
      await waitForRefresh()

      fireEvent.click(getColumnToggle('extra'))
      await user.click(screen.getByText('Import data'))
      expect(saveContent).toHaveBeenCalledWith(
        expect.objectContaining({
          selectedHeaders: ['id', 'note'],
          emptyStringAsNullHeaders: expect.not.arrayContaining(['note']),
          rows: [{ id: '1', note: '', extra: 'omit' }],
        })
      )
    }
  )

  it('selects every column again when different data is loaded', async () => {
    const user = userEvent.setup({ pointerEventsCheck: PointerEventsCheckLevel.Never })
    await loadCsv(user, CSV)
    await openConfiguration(user)
    await user.click(getColumnToggle('extra'))
    expect(getColumnToggle('extra')).toHaveAttribute('aria-pressed', 'false')

    await loadCsv(user, 'id,note,extra\n2,second,omit')
    await openConfiguration(user)

    expect(await screen.findByText('second')).toBeInTheDocument()
    expect(getColumnToggle('extra')).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('SpreadsheetImport tabs', () => {
  it('stays on the open tab when the uploaded file is parsed again in the background', async () => {
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(800)
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(400)
    const user = userEvent.setup({ pointerEventsCheck: PointerEventsCheckLevel.Never })
    customRender(
      <SpreadsheetImport visible selectedTable={table} saveContent={vi.fn()} closePanel={vi.fn()} />
    )
    await uploadCsv(user, CSV)
    await openConfiguration(user)
    fireEvent.click(getColumnToggle('extra'))
    fireEvent.click(getColumnToggle('note'))

    fireEvent.click(getColumnToggle('note'))
    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Paste text' }))
    // Parsing the same file directly takes at least as long as the parse in the background
    await parseSpreadsheet(new File([CSV], 'notes.csv', { type: 'text/csv' }), vi.fn(), undefined)
    await act(async () => {})
    expect(screen.getByRole('tab', { name: 'Paste text' })).toHaveAttribute('aria-selected', 'true')

    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Upload CSV' }))
    await openConfiguration(user)
    expect(getColumnToggle('extra')).toHaveAttribute('aria-pressed', 'false')
    await waitForRefresh()
    vi.restoreAllMocks()
  })
})
