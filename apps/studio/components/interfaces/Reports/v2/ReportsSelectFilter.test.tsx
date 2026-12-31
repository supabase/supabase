import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { describe, expect, it, vi } from 'vitest'

import { ReportsSelectFilter } from './ReportsSelectFilter'
import { customRender } from '@/tests/lib/custom-render'

mockAnimationsApi()

const options = [
  { label: 'send-invoice', value: 'invoice' },
  { label: 'send-receipt', value: 'receipt' },
  { label: 'sync-products', value: 'products' },
]

describe('ReportsSelectFilter', () => {
  it('toggles the highlighted search result with Enter and waits for Apply', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    customRender(
      <ReportsSelectFilter
        label="Function"
        options={options}
        value={[]}
        onChange={onChange}
        showSearch
      />
    )

    await user.click(await screen.findByRole('button', { name: 'Function' }))
    const search = await screen.findByRole('combobox')
    await user.type(search, 'send')
    await user.keyboard('{ArrowDown}')
    await waitFor(() =>
      expect(screen.getByRole('option', { selected: true })).toHaveTextContent('send-receipt')
    )
    await user.keyboard('{Enter}')

    const receipt = screen.getByRole('checkbox', { name: 'send-receipt' })
    expect(receipt).toBeChecked()
    expect(search).toHaveFocus()
    expect(onChange).not.toHaveBeenCalled()

    await user.keyboard('{Enter}')
    expect(receipt).not.toBeChecked()
    await user.keyboard('{Enter}')
    await user.click(screen.getByRole('button', { name: 'Apply' }))
    expect(onChange).toHaveBeenCalledWith(['receipt'])
  })

  it('toggles once per click on the label or checkbox without a search field', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    customRender(
      <ReportsSelectFilter label="Function" options={options} value={[]} onChange={onChange} />
    )

    await user.click(await screen.findByRole('button', { name: 'Function' }))
    const invoice = await screen.findByRole('checkbox', { name: 'send-invoice' })
    await user.click(screen.getByText('send-invoice'))
    expect(invoice).toBeChecked()
    await user.click(invoice)
    expect(invoice).not.toBeChecked()
    await user.click(screen.getByRole('button', { name: 'Apply' }))
    expect(onChange).toHaveBeenCalledWith([])
  })
})
