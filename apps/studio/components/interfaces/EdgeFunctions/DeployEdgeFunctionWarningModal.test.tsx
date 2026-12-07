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
      unimportedFiles={unimportedFiles}
      onCancel={vi.fn()}
      onConfirm={onConfirm}
    />
  )
  return { onConfirm }
}

describe('DeployEdgeFunctionWarningModal', () => {
  test('does not warn about unimported files when there are none', () => {
    renderModal([])

    expect(screen.getByText('Confirm to deploy updates')).toBeInTheDocument()
    expect(screen.queryByText(/imported and won.t be deployed/i)).not.toBeInTheDocument()
  })

  test('names a single unimported file', () => {
    renderModal(['file2.ts'])

    expect(screen.getByText(/This file isn.t imported and won.t be deployed/)).toBeInTheDocument()
    expect(screen.getByText('file2.ts')).toBeInTheDocument()
    expect(
      screen.getByText(/Import it from your entrypoint file to include it/)
    ).toBeInTheDocument()
  })

  test('lists every unimported file', () => {
    renderModal(['file2.ts', 'utils/helper.ts'])

    expect(
      screen.getByText(/These files aren.t imported and won.t be deployed/)
    ).toBeInTheDocument()
    expect(screen.getByText('file2.ts')).toBeInTheDocument()
    expect(screen.getByText('utils/helper.ts')).toBeInTheDocument()
    expect(
      screen.getByText(/Import them from your entrypoint file to include them/)
    ).toBeInTheDocument()
  })

  test('still lets the user deploy despite the warning', async () => {
    const user = userEvent.setup()
    const { onConfirm } = renderModal(['file2.ts'])

    await user.click(screen.getByRole('button', { name: 'Deploy updates' }))

    expect(onConfirm).toHaveBeenCalledTimes(1)
  })
})
