import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { describe, expect, it, vi } from 'vitest'

import { ReportsNumericFilter } from './ReportsNumericFilter'
import { customRender } from '@/tests/lib/custom-render'

mockAnimationsApi()

describe('ReportsNumericFilter', () => {
  it('keeps zero visible and applies it as a filter', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    customRender(
      <ReportsNumericFilter
        label="Calls"
        value={null}
        onChange={onChange}
        min={0}
        defaultOperator=">="
      />
    )

    await user.click(await screen.findByRole('button', { name: 'Calls' }))
    const input = await screen.findByRole('spinbutton')
    await user.click(input)
    await user.keyboard('0')
    expect(input).toHaveValue(0)

    fireEvent.click(screen.getByRole('button', { name: 'Apply' }))
    expect(onChange).toHaveBeenCalledWith({ operator: '>=', value: 0 })
  })

  it('keeps the filter open when Apply would submit an out-of-range value', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    customRender(<ReportsNumericFilter label="Calls" value={null} onChange={onChange} min={0} />)

    await user.click(await screen.findByRole('button', { name: 'Calls' }))
    const input = await screen.findByRole('spinbutton')
    fireEvent.change(input, { target: { value: '-1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }))

    expect(onChange).not.toHaveBeenCalled()
    expect(input).toBeInTheDocument()
  })
})
