import { fireEvent, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { JsonEditor } from './JsonEditor'
import { customRender } from '@/tests/lib/custom-render'

vi.mock('@/components/ui/CodeEditor/CodeEditor', () => ({
  CodeEditor: ({
    value,
    onInputChange,
  }: {
    value: string
    onInputChange: (value: string) => void
  }) => (
    <textarea
      aria-label="editor"
      value={value}
      onChange={(event) => onInputChange(event.target.value)}
    />
  ),
}))

const onRowChange = vi.fn()

const renderEditor = (data: unknown, isArray = false) => {
  const props = {
    row: { idx: 0, data },
    column: { key: 'data', name: 'data' },
    isEditable: true,
    isArray,
    onRowChange,
    onExpandEditor: vi.fn(),
  } as unknown as ComponentProps<typeof JsonEditor>
  customRender(<JsonEditor {...props} />)
  return screen.getByRole('textbox', { name: 'editor' })
}

describe('JsonEditor', () => {
  beforeEach(() => {
    onRowChange.mockClear()
  })

  it('shows and saves large numbers without rounding them', () => {
    const editor = renderEditor('{"id": 1866542978912034817}')
    expect(editor).toHaveValue('{\n  "id": 1866542978912034817\n}')

    fireEvent.change(editor, { target: { value: '{ "id": 1866542978912034819 }' } })
    fireEvent.keyDown(editor, { key: 'Enter' })

    expect(onRowChange).toHaveBeenCalledWith({ idx: 0, data: '{"id":1866542978912034819}' }, true)
  })

  it('saves array values parsed', () => {
    const editor = renderEditor(['a'], true)

    fireEvent.change(editor, { target: { value: '["a", "b"]' } })
    fireEvent.keyDown(editor, { key: 'Enter' })

    expect(onRowChange).toHaveBeenCalledWith({ idx: 0, data: ['a', 'b'] }, true)
  })
})
