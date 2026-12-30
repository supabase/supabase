import type { PGTable } from '@supabase/pg-meta'
import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { SpreadsheetImport } from './SpreadsheetImport'
import { customRender } from '@/tests/lib/custom-render'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

mockAnimationsApi()

const CSV = 'id,title,note\n1,"",\n2,,example'

const table: PGTable = {
  id: 1,
  schema: 'public',
  name: 'csv_paste',
  rls_enabled: false,
  rls_forced: false,
  replica_identity: 'DEFAULT',
  bytes: 0,
  size: '0 bytes',
  live_rows_estimate: 0,
  dead_rows_estimate: 0,
  comment: null,
  primary_keys: [{ table_id: 1, name: 'id', schema: 'public', table_name: 'csv_paste' }],
  relationships: [],
  columns: [
    {
      id: '1',
      table_id: 1,
      schema: 'public',
      table: 'csv_paste',
      name: 'id',
      ordinal_position: 1,
      data_type: 'integer',
      format: 'int4',
      is_identity: false,
      identity_generation: null,
      is_generated: false,
      is_nullable: false,
      is_updatable: true,
      is_unique: false,
      check: null,
      default_value: null,
      enums: [],
      comment: null,
    },
    {
      id: '2',
      table_id: 1,
      schema: 'public',
      table: 'csv_paste',
      name: 'title',
      ordinal_position: 2,
      data_type: 'text',
      format: 'text',
      is_identity: false,
      identity_generation: null,
      is_generated: false,
      is_nullable: false,
      is_updatable: true,
      is_unique: false,
      check: null,
      default_value: null,
      enums: [],
      comment: null,
    },
    {
      id: '3',
      table_id: 1,
      schema: 'public',
      table: 'csv_paste',
      name: 'note',
      ordinal_position: 3,
      data_type: 'text',
      format: 'text',
      is_identity: false,
      identity_generation: null,
      is_generated: false,
      is_nullable: true,
      is_updatable: true,
      is_unique: false,
      check: null,
      default_value: null,
      enums: [],
      comment: null,
    },
  ],
}

describe('SpreadsheetImport required columns with empty cells', () => {
  const saveContent = vi.fn()

  beforeEach(() => {
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(800)
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(400)
    mockProjectGrantContext({ ref: 'default' })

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

  it('keeps empty cells as empty strings in pasted rows and only previews NULL for nullable columns', async () => {
    const user = userEvent.setup()

    await user.click(screen.getByRole('tab', { name: 'Paste text' }))
    fireEvent.change(screen.getByRole('textbox'), { target: { value: CSV } })

    expect(await screen.findByText('Preview data to be imported')).toBeInTheDocument()
    // Only the nullable `note` cell in row 1 should preview as NULL; `title` (NOT NULL) stays blank
    expect(await screen.findAllByText('NULL')).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'Import data' }))

    expect(saveContent).toHaveBeenCalledWith(
      expect.objectContaining({
        selectedHeaders: ['id', 'title', 'note'],
        rows: [
          { id: '1', title: '', note: '' },
          { id: '2', title: '', note: 'example' },
        ],
      })
    )
  })

  it('only previews NULL for nullable columns when uploading a CSV file', async () => {
    const input = document.querySelector<HTMLInputElement>('input[type="file"]')
    const user = userEvent.setup()
    await user.upload(input!, new File([CSV], 'csv_paste.csv', { type: 'text/csv' }))

    expect(await screen.findByText('Preview data to be imported')).toBeInTheDocument()
    expect(await screen.findAllByText('NULL')).toHaveLength(1)
  })
})
