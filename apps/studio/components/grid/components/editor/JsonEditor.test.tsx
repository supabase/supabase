import { fireEvent, screen } from '@testing-library/react'
import type { RenderEditCellProps } from 'react-data-grid'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { JsonEditor } from './JsonEditor'
import { customRender } from '@/tests/lib/custom-render'

// Monaco doesn't run in jsdom
vi.mock('@/components/ui/CodeEditor/CodeEditor', () => ({
  CodeEditor: ({
    value,
    onInputChange,
  }: {
    value: string
    onInputChange?: (value: string | undefined) => void
  }) => (
    <textarea
      aria-label="JSON value"
      value={value}
      onChange={(event) => onInputChange?.(event.target.value)}
    />
  ),
}))

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }))

type Row = { id: number; metadata: unknown }

const saveCell = (input: string) => {
  const onRowChange = vi.fn()
  const row: Row = { id: 1, metadata: { a: 1 } }
  const props = {
    row,
    column: { key: 'metadata', name: 'metadata' },
    onRowChange,
  } as unknown as RenderEditCellProps<Row>

  customRender(<JsonEditor {...props} isEditable onExpandEditor={vi.fn()} />)

  const editor = screen.getByRole('textbox', { name: 'JSON value' })
  fireEvent.change(editor, { target: { value: input } })
  fireEvent.keyDown(editor, { key: 'Enter' })

  return onRowChange
}

describe('JsonEditor', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('saves JSON with trailing commas', () => {
    const onRowChange = saveCell('{"a": 2, "b": [1, 2,],}')

    expect(onRowChange).toHaveBeenCalledWith({ id: 1, metadata: { a: 2, b: [1, 2] } }, true)
    expect(toast.error).not.toHaveBeenCalled()
  })

  it('saves valid JSON unchanged when a string contains a comma before a bracket', () => {
    const onRowChange = saveCell('{"pattern": "[a,]"}')

    expect(onRowChange).toHaveBeenCalledWith({ id: 1, metadata: { pattern: '[a,]' } }, true)
  })

  it('rejects JSON that is still invalid without trailing commas', () => {
    const onRowChange = saveCell('{"a": }')

    expect(onRowChange).not.toHaveBeenCalled()
    expect(toast.error).toHaveBeenCalledWith('Please enter a valid JSON')
  })
})
