import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { expect, test, vi } from 'vitest'

import type { FileData } from './FileExplorerAndEditor.types'
import { FileExplorerAndEditor } from './index'
import { customRender } from '@/tests/lib/custom-render'

vi.mock('@/components/ui/AIEditor', () => ({
  AIEditor: ({ value }: { value: string }) => (
    <textarea aria-label="File contents" readOnly value={value} />
  ),
}))

function Editor() {
  const [files, setFiles] = useState<FileData[]>([
    { id: 1, name: 'index.ts', content: 'first file', state: 'unchanged' },
    { id: 2, name: 'message.ts', content: 'second file', state: 'unchanged' },
  ])
  const [selectedFileId, setSelectedFileId] = useState(1)

  return (
    <FileExplorerAndEditor
      files={files}
      onFilesChange={setFiles}
      selectedFileId={selectedFileId}
      setSelectedFileId={setSelectedFileId}
    />
  )
}

test.each(['Enter', 'Space'])('opens the focused file with %s', async (key) => {
  const user = userEvent.setup()
  customRender(<Editor />)

  const first = screen.getByRole('treeitem', { name: /index\.ts/ })
  const second = screen.getByRole('treeitem', { name: /message\.ts/ })
  await user.click(first)
  await user.keyboard('{ArrowDown}')
  expect(second).toHaveFocus()
  expect(screen.getByRole('treeitem', { selected: true })).toBe(first)

  await user.keyboard(`[${key}]`)
  expect(screen.getByRole('treeitem', { selected: true })).toBe(second)
  const editor = screen.getByRole('textbox', { name: 'File contents' })
  expect(editor).toHaveValue('second file')

  await user.click(first)
  expect(editor).toHaveValue('first file')
  await user.keyboard(`{ArrowDown}[${key}]`)
  expect(editor).toHaveValue('second file')
})

test('keeps the remaining file open after activating a file twice and deleting it', async () => {
  const user = userEvent.setup()
  customRender(<Editor />)

  const first = screen.getByRole('treeitem', { name: /index\.ts/ })
  await user.click(first)
  await user.keyboard('{ArrowDown}{Enter}{Enter}')
  const selected = screen.getByRole('treeitem', { name: /message\.ts/, selected: true })
  await user.pointer({ keys: '[MouseRight]', target: selected })
  await user.click(await screen.findByRole('menuitem', { name: 'Delete file' }))

  expect(screen.queryByRole('treeitem', { name: /message\.ts/ })).not.toBeInTheDocument()
  expect(screen.getByRole('treeitem', { selected: true })).toBe(first)
  expect(first).toHaveAttribute('tabindex', '0')
  expect(screen.getByRole('textbox', { name: 'File contents' })).toHaveValue('first file')
})
