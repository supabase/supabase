import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { SpreadSheetFileUpload } from './SpreadSheetFileUpload'
import { customRender } from '@/tests/lib/custom-render'

describe('SpreadSheetFileUpload', () => {
  it.each(['{Enter}', '[Space]'])('opens the file picker once with %s', async (key) => {
    const user = userEvent.setup()
    const { container } = customRender(
      <SpreadSheetFileUpload
        uploadedFile={undefined}
        onFileUpload={vi.fn()}
        parseProgress={0}
        removeUploadedFile={vi.fn()}
      />
    )
    const onFileClick = vi.fn()
    container.querySelector('input[type="file"]')?.addEventListener('click', onFileClick)

    await user.tab()
    expect(screen.getByRole('button', { name: /browse your files/i })).toHaveFocus()

    await user.keyboard(key)
    expect(onFileClick).toHaveBeenCalledTimes(1)
  })

  it('keeps focus on the selected file and announces progress until the check finishes', async () => {
    const user = userEvent.setup()
    const file = new File(['id\n1'], 'orders.csv', { type: 'text/csv' })
    const props = { onFileUpload: vi.fn(), removeUploadedFile: vi.fn() }
    const { container, rerender } = customRender(
      <SpreadSheetFileUpload {...props} uploadedFile={undefined} parseProgress={0} />
    )
    const status = screen.getByRole('status')
    expect(status).toBeEmptyDOMElement()

    await user.tab()
    await user.keyboard('{Enter}')
    await user.upload(container.querySelector<HTMLInputElement>('input[type="file"]')!, file)
    rerender(<SpreadSheetFileUpload {...props} uploadedFile={file} parseProgress={0} />)

    expect(screen.getByText(file.name)).toHaveFocus()
    expect(status).toHaveTextContent('Checking orders.csv...')

    rerender(<SpreadSheetFileUpload {...props} uploadedFile={file} parseProgress={100} />)
    expect(status).toHaveTextContent('Finished checking orders.csv.')
    await user.tab()
    expect(screen.getByRole('button', { name: 'Remove File' })).toHaveFocus()
  })

  it('leaves focus alone when the file was not chosen with the picker', () => {
    const file = new File(['id\n1'], 'orders.csv')
    const props = { onFileUpload: vi.fn(), removeUploadedFile: vi.fn() }
    const { rerender } = customRender(
      <SpreadSheetFileUpload {...props} uploadedFile={undefined} parseProgress={0} />
    )

    rerender(<SpreadSheetFileUpload {...props} uploadedFile={file} parseProgress={0} />)
    expect(screen.getByText(file.name)).not.toHaveFocus()
  })
})
