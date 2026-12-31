import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { describe, expect, it, vi } from 'vitest'

import { ReportsNumericFilter } from './ReportsNumericFilter'
import { customRender } from '@/tests/lib/custom-render'

mockAnimationsApi()

describe('ReportsNumericFilter', () => {
  it.each([
    { text: '0.5', expected: 0.5 },
    { text: '1.05', expected: 1.05 },
    { text: '0.50', expected: 0.5 },
    { text: '0.501', expected: 0.501 },
    { text: '0', expected: 0 },
  ])(
    'keeps the selected operator when replacing a value with $text',
    async ({ text, expected }) => {
      const user = userEvent.setup()
      const onChange = vi.fn()
      customRender(
        <ReportsNumericFilter
          label="Execution Time"
          value={{ operator: '<', value: 2 }}
          onChange={onChange}
          defaultOperator=">="
          min={0}
          step="any"
        />
      )

      await user.click(await screen.findByRole('button', { name: /Execution Time/ }))
      const input = await screen.findByRole('spinbutton')
      await user.clear(input)
      for (const key of text) await user.keyboard(key)
      expect(input).toHaveValue(expected)
      expect(onChange).not.toHaveBeenCalled()

      await user.click(screen.getByRole('button', { name: 'Apply' }))
      expect(onChange).toHaveBeenCalledWith({ operator: '<', value: expected })
    }
  )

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
