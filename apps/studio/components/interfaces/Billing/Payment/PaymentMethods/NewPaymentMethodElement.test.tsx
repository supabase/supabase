import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { expect, it, vi } from 'vitest'

import { NewPaymentMethodElement, type PaymentMethodElementRef } from './NewPaymentMethodElement'
import { render } from '@/tests/helpers'

const { addressElement, getValue, createPaymentMethod } = vi.hoisted(() => ({
  addressElement: vi.fn(),
  getValue: vi.fn(),
  createPaymentMethod: vi.fn(async () => ({ paymentMethod: { id: 'pm_test' } })),
}))

vi.mock('@stripe/react-stripe-js', () => ({
  AddressElement: (props: unknown) => {
    addressElement(props)
    return null
  },
  PaymentElement: () => null,
  useElements: () => ({ submit: async () => ({}), getElement: () => ({ getValue }) }),
  useStripe: () => ({ createPaymentMethod }),
}))

const address = { country: 'CA', line1: '123 Main St' }
const gst = { type: 'ca_gst_hst', value: '123456789RT0001', country: 'CA' }
const qst = { type: 'ca_qst', value: '1234567890TQ0001', country: 'CA' }

function setAddress(next = address, complete = true) {
  const event = { complete, value: { address: next, name: 'Acme' } }
  getValue.mockResolvedValue(event)
  const props = addressElement.mock.lastCall?.[0]
  act(() => {
    props.onReady()
    props.onChange(event)
  })
}

function renderCheckout(currentTaxIds = [gst, qst]) {
  const ref = createRef<PaymentMethodElementRef>()
  const onPreview = vi.fn()
  render(
    <NewPaymentMethodElement
      ref={ref}
      readOnly={false}
      currentAddress={address}
      currentTaxIds={currentTaxIds}
      onBillingDetailsChange={onPreview}
    />
  )
  setAddress()
  return {
    onPreview,
    user: userEvent.setup(),
    getFormValues: () => act(async () => ref.current?.getFormValues()),
    submitPayment: () => act(async () => ref.current?.createPaymentMethod()),
  }
}

it('allows removing one of two tax IDs but keeps the last one during business checkout', async () => {
  const { user, getFormValues } = renderCheckout()
  await user.click(screen.getByRole('button', { name: 'Remove Canada - CA QST' }))
  expect(screen.queryByRole('button', { name: /Remove/ })).not.toBeInTheDocument()
  expect(await getFormValues()).toMatchObject({ taxIds: [gst] })
})

it('uses the same two IDs for the preview, billing validation and payment', async () => {
  const { getFormValues, submitPayment, onPreview, user } = renderCheckout()
  const input = screen.getByRole('textbox', { name: 'Canada - CA QST number' })
  await user.clear(input)
  expect(await submitPayment()).toBeUndefined()
  expect(input).toHaveAccessibleDescription('Enter a valid tax ID.')
  expect(screen.getByRole('textbox', { name: 'Canada - CA GST/HST number' })).not.toBeInvalid()
  expect(createPaymentMethod).not.toHaveBeenCalled()
  await user.paste(' 1234567890TQ0002 ')
  expect(input).not.toBeInvalid()
  const taxIds = [gst, { ...qst, value: '1234567890TQ0002' }]
  expect(onPreview).toHaveBeenLastCalledWith({ address, tax_ids: taxIds })
  expect(await getFormValues()).toMatchObject({ address, taxIds })
  expect(await submitPayment()).toMatchObject({ address, taxIds })
})

it('clears both IDs when opting out of a business purchase and restores them when rechecked', async () => {
  const { getFormValues, onPreview, user } = renderCheckout()
  const checkbox = screen.getByRole('checkbox', { name: /purchasing as a business/i })
  await user.click(checkbox)
  expect(onPreview).toHaveBeenLastCalledWith({ address, tax_ids: [] })
  expect(await getFormValues()).toMatchObject({ taxIds: [] })
  await user.click(checkbox)
  expect(await getFormValues()).toMatchObject({ taxIds: [gst, qst] })
})

it('drops the old IDs on a country change and waits for a complete address before previewing', async () => {
  const { getFormValues, onPreview, user } = renderCheckout()
  const austria = { country: 'AT', line1: '1 Main St' }
  setAddress(austria, false)
  expect(onPreview).toHaveBeenLastCalledWith(undefined)
  expect(screen.queryByDisplayValue(qst.value)).not.toBeInTheDocument()
  setAddress(austria)
  await user.click(screen.getByRole('textbox', { name: /AT VAT/ }))
  await user.paste('12345678')
  const taxIds = [{ country: 'AT', type: 'eu_vat', value: 'ATU12345678' }]
  expect(onPreview).toHaveBeenLastCalledWith({ address: austria, tax_ids: taxIds })
  expect(await getFormValues()).toMatchObject({ address: austria, taxIds })
})

it('adds two tax IDs to a new Canadian business purchase', async () => {
  const { getFormValues, onPreview, user } = renderCheckout([])
  expect(onPreview).toHaveBeenLastCalledWith({ address, tax_ids: [] })
  await user.click(screen.getByRole('checkbox', { name: /purchasing as a business/i }))
  await user.click(screen.getByRole('combobox'))
  await user.click(await screen.findByText('Canada - CA GST/HST'))
  await user.click(screen.getByRole('button', { name: 'Add another tax ID' }))
  await user.click(screen.getByRole('textbox', { name: 'Canada - CA GST/HST number' }))
  await user.paste(gst.value)
  const picker = screen.getByRole('combobox', { name: 'Select tax ID' })
  expect(await getFormValues()).toBeUndefined()
  expect(picker).toHaveAccessibleDescription('Select a tax ID type.')
  await user.click(picker)
  await user.click(await screen.findByText('Canada - CA QST'))
  await user.click(screen.getByRole('textbox', { name: 'Canada - CA QST number' }))
  await user.paste(qst.value)
  expect(onPreview).toHaveBeenLastCalledWith({ address, tax_ids: [gst, qst] })
  expect(await getFormValues()).toMatchObject({ address, taxIds: [gst, qst] })
})
