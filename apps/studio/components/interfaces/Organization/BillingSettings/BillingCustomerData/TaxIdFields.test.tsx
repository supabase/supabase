import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from 'react-hook-form'
import { Button, Form } from 'ui'
import { expect, it, vi } from 'vitest'

import { TaxIdFields, type TaxIdFormValues } from './TaxIdFields'
import { render } from '@/tests/helpers'

const gst = { country: 'CA', type: 'ca_gst_hst', value: '123456789RT0001' }
const qst = { country: 'CA', type: 'ca_qst', value: '1234567890TQ0002' }

function Editor({
  taxIds,
  onSave,
}: TaxIdFormValues & { onSave: (values: TaxIdFormValues) => void }) {
  const form = useForm<TaxIdFormValues>({ defaultValues: { taxIds } })
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((data) => onSave(data))}>
        <TaxIdFields form={form} addressCountry={taxIds[0].country} />
        <Button type="submit">Save</Button>
      </form>
    </Form>
  )
}

it('offers only unused types for a second Canadian tax ID and keeps it when the first is removed', async () => {
  const user = userEvent.setup()
  const onSave = vi.fn()
  render(<Editor taxIds={[gst]} onSave={onSave} />)
  await user.click(screen.getByRole('button', { name: 'Add another tax ID' }))
  await user.click(screen.getByRole('combobox', { name: 'Select tax ID' }))
  const list = within(await screen.findByRole('listbox'))
  expect(list.queryByText('GST/HST')).not.toBeInTheDocument()
  await user.click(list.getByText('QST'))
  await user.click(screen.getByRole('textbox', { name: 'QST number' }))
  await user.paste(qst.value)
  expect(screen.queryByText('Add another tax ID')).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(onSave).toHaveBeenCalledWith({ taxIds: [gst, qst] })
  await user.click(screen.getByRole('button', { name: 'Remove GST/HST' }))
  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(onSave).toHaveBeenLastCalledWith({ taxIds: [qst] })
})

it('does not offer a second tax ID outside Canada', () => {
  const ein = { country: 'US', type: 'us_ein', value: '12-3456789' }
  render(<Editor taxIds={[ein]} onSave={vi.fn()} />)
  expect(screen.getByDisplayValue(ein.value)).toBeInTheDocument()
  expect(screen.queryByText('Add another tax ID')).not.toBeInTheDocument()
})
