import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'

import { DeployEdgeFunctionWarningModal } from './DeployEdgeFunctionWarningModal'
import { customRender } from '@/tests/lib/custom-render'

const renderModal = (unimportedFiles?: string[], onConfirm = vi.fn()) => {
  customRender(
    <DeployEdgeFunctionWarningModal
      visible
      isDeploying={false}
      entrypointFileName="index.ts"
      unimportedFiles={unimportedFiles}
      onCancel={vi.fn()}
      onConfirm={onConfirm}
    />
  )
  return { onConfirm }
}

// The sentences contain inline `<code>`, so match on a paragraph's full text
const getParagraph = (text: string) =>
  screen.getByText((_, element) => element?.tagName === 'P' && element.textContent === text)

describe('DeployEdgeFunctionWarningModal', () => {
  test('does not mention imports when every file is imported', () => {
    renderModal([])

    expect(screen.getByText('Confirm to deploy updates')).toBeInTheDocument()
    expect(screen.queryByText(/must import|missing imports/)).not.toBeInTheDocument()
  })

  test('tells the user which file must import a single unimported file', () => {
    renderModal(['file2.ts'])

    expect(
      getParagraph(
        'index.ts must import file2.ts for it to be deployed with your Edge Function. You can still deploy without it.'
      )
    ).toBeInTheDocument()
  })

  test('names the entrypoint and lists every unimported file', () => {
    renderModal(['file2.ts', 'utils/helper.ts'])

    expect(
      getParagraph(
        'The following files are missing imports in index.ts, so they won’t be deployed:'
      )
    ).toBeInTheDocument()
    expect(screen.getByText('file2.ts')).toBeInTheDocument()
    expect(screen.getByText('utils/helper.ts')).toBeInTheDocument()
    expect(
      getParagraph(
        'Add import statements for your files to deploy them with your Edge Function. You can still deploy without them.'
      )
    ).toBeInTheDocument()
  })

  test('still lets the user deploy despite the note', async () => {
    const user = userEvent.setup()
    const { onConfirm } = renderModal(['file2.ts'])

    await user.click(screen.getByRole('button', { name: 'Deploy updates' }))

    expect(onConfirm).toHaveBeenCalledTimes(1)
  })
})
