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
})
