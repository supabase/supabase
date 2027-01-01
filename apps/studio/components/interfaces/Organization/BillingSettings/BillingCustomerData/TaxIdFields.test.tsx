import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useMemo } from 'react'
import { Button, Form } from 'ui'
import { expect, it, vi } from 'vitest'

import { TaxIdFields, type TaxIdFormValues } from './TaxIdFields'
import { useBillingCustomerDataForm } from './useBillingCustomerDataForm'
import { render } from '@/tests/helpers'

const gst = { country: 'CA', type: 'ca_gst_hst', value: '123456789RT0001' }
const qst = { country: 'CA', type: 'ca_qst', value: '1234567890TQ0002' }

function Editor({
  taxIds,
  onSave,
}: TaxIdFormValues & { onSave: (values: TaxIdFormValues) => void }) {
  const country = taxIds[0]?.country ?? 'CA'
  const customerProfile = useMemo(
    () => ({ billing_name: 'Acme', address: { country, line1: '123 Main St' } }),
    [country]
  )
  const { form, handleSubmit, addressCountry } = useBillingCustomerDataForm({
    customerProfile,
    taxIds,
    onCustomerDataChange: async ({ tax_ids }) => onSave({ taxIds: [...tax_ids] }),
  })
  return (
    <Form {...form}>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          return handleSubmit()
        }}
      >
        <TaxIdFields form={form} addressCountry={addressCountry} />
        <Button type="submit">Save</Button>
      </form>
    </Form>
  )
}

it('lets a customer add their first tax ID and remove it again in billing settings', async () => {
  const user = userEvent.setup()
  const onSave = vi.fn()
  render(<Editor taxIds={[]} onSave={onSave} />)
  await user.click(screen.getByRole('combobox', { name: 'Select tax ID' }))
  await user.click(await screen.findByRole('option', { name: 'Canada - CA GST/HST' }))
  await user.click(screen.getByRole('textbox', { name: 'Canada - CA GST/HST number' }))
  await user.paste(gst.value)
  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(onSave).toHaveBeenCalledWith({ taxIds: [gst] })

  await user.click(screen.getByRole('button', { name: 'Remove Canada - CA GST/HST' }))
  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(onSave).toHaveBeenLastCalledWith({ taxIds: [] })
})

it('keeps an edited number when reselecting the same type and clears it when switching types', async () => {
  const user = userEvent.setup()
  render(<Editor taxIds={[gst]} onSave={vi.fn()} />)
  const input = screen.getByRole('textbox', { name: 'Canada - CA GST/HST number' })
  await user.clear(input)
  await user.paste('123456789RT0002')

  await user.click(screen.getByRole('combobox', { name: 'Canada - CA GST/HST' }))
  await user.click(await screen.findByRole('option', { name: 'Canada - CA GST/HST' }))
  expect(screen.getByRole('textbox', { name: 'Canada - CA GST/HST number' })).toHaveValue(
    '123456789RT0002'
  )

  await user.click(screen.getByRole('combobox', { name: 'Canada - CA GST/HST' }))
  await user.click(await screen.findByRole('option', { name: 'Canada - CA QST' }))
  expect(screen.getByRole('textbox', { name: 'Canada - CA QST number' })).toHaveValue('')
})

it('offers only unused types for a second Canadian tax ID and keeps it when the first is removed', async () => {
  const user = userEvent.setup()
  const onSave = vi.fn()
  render(<Editor taxIds={[gst]} onSave={onSave} />)
  await user.click(screen.getByRole('button', { name: 'Add another tax ID' }))
  await user.click(screen.getByRole('combobox', { name: 'Select tax ID' }))
  const list = within(await screen.findByRole('listbox'))
  expect(list.queryByText('Canada - CA GST/HST')).not.toBeInTheDocument()
  await user.click(list.getByText('Canada - CA QST'))
  await user.click(screen.getByRole('textbox', { name: 'Canada - CA QST number' }))
  await user.paste(qst.value)
  expect(screen.queryByText('Add another tax ID')).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(onSave).toHaveBeenCalledWith({ taxIds: [gst, qst] })
  await user.click(screen.getByRole('button', { name: 'Remove Canada - CA GST/HST' }))
  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(onSave).toHaveBeenLastCalledWith({ taxIds: [qst] })
})

it('shows errors on the edited ID and clears them when it is corrected or removed', async () => {
  const user = userEvent.setup()
  const onSave = vi.fn()
  render(<Editor taxIds={[gst, qst]} onSave={onSave} />)
  const input = screen.getByRole('textbox', { name: 'Canada - CA QST number' })
  await user.clear(input)
  await user.type(input, '1')
  expect(input).toHaveAccessibleDescription('Enter a valid tax ID.')
  expect(screen.getByRole('textbox', { name: 'Canada - CA GST/HST number' })).not.toBeInvalid()
  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(onSave).not.toHaveBeenCalled()
  await user.clear(input)
  await user.paste(qst.value)
  expect(input).not.toBeInvalid()
  await user.clear(input)
  await user.click(screen.getByRole('button', { name: 'Remove Canada - CA QST' }))
  expect(screen.queryByText('Enter a valid tax ID.')).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(onSave).toHaveBeenCalledWith({ taxIds: [gst] })
})

it('does not offer a second tax ID outside Canada', () => {
  const ein = { country: 'US', type: 'us_ein', value: '12-3456789' }
  render(<Editor taxIds={[ein]} onSave={vi.fn()} />)
  expect(screen.getByDisplayValue(ein.value)).toBeInTheDocument()
  expect(screen.queryByText('Add another tax ID')).not.toBeInTheDocument()
})
