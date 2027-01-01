import type { StripeAddressElementChangeEvent } from '@stripe/stripe-js'
import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { useBillingCustomerDataForm } from '@/components/interfaces/Organization/BillingSettings/BillingCustomerData/useBillingCustomerDataForm'
import type { CustomerAddress, CustomerTaxId } from '@/data/organizations/types'

type BillingProfile = ReturnType<typeof makeCustomerProfile>
type CustomerChangeHandler = Parameters<
  typeof useBillingCustomerDataForm
>[0]['onCustomerDataChange']

type HookPropsWithTaxId = {
  customerProfile: BillingProfile
  taxIds: readonly CustomerTaxId[]
  onCustomerDataChange: CustomerChangeHandler
}

type HookPropsWithoutTaxId = {
  customerProfile: BillingProfile
  onCustomerDataChange: CustomerChangeHandler
}

type HookPropsHydrated = {
  customerProfile: BillingProfile | null | undefined
  onCustomerDataChange: CustomerChangeHandler
}

const makeCustomerProfile = (
  overrides?: Partial<{ address: CustomerAddress; billing_name: string }>
) => ({
  billing_name: 'Acme Inc',
  address: {
    line1: '123 Main St',
    line2: 'Suite 100',
    city: 'New York',
    state: 'NY',
    postal_code: '10001',
    country: 'US',
  },
  ...overrides,
})

const makeTaxId = (overrides?: Partial<CustomerTaxId>): CustomerTaxId => ({
  type: 'us_ein',
  value: '12-3456789',
  country: 'US',
  ...overrides,
})

const makeAddressChangeEvent = (
  overrides?: Partial<{
    name: string
    address: Partial<CustomerAddress>
    complete: boolean
  }>
): StripeAddressElementChangeEvent => ({
  complete: overrides?.complete ?? true,
  elementType: 'address',
  elementMode: 'billing',
  empty: false,
  isNewAddress: false,
  value: {
    address: {
      city: overrides?.address?.city ?? 'San Francisco',
      country: overrides?.address?.country ?? 'US',
      line1: overrides?.address?.line1 ?? '500 Market St',
      line2: overrides?.address?.line2 ?? '',
      postal_code: overrides?.address?.postal_code ?? '94105',
      state: overrides?.address?.state ?? 'CA',
    },
    name: overrides?.name ?? 'Updated Company',
  },
})

const submitHook = async <TResult,>(submit: () => Promise<TResult>) => {
  let result: TResult | undefined
  await act(async () => {
    result = await submit()
  })
  return result as TResult
}

describe('useBillingCustomerDataForm', () => {
  it('initializes tax ID fields and address country from the provided profile', () => {
    const customerProfile = makeCustomerProfile({
      address: {
        line1: '1 Infinite Loop',
        line2: '',
        city: 'Cupertino',
        state: 'CA',
        postal_code: '95014',
        country: 'US',
      },
    })
    const taxIds: readonly CustomerTaxId[] = [makeTaxId()]

    const { result } = renderHook(
      ({ customerProfile, taxIds, onCustomerDataChange }: HookPropsWithTaxId) =>
        useBillingCustomerDataForm({
          customerProfile,
          taxIds,
          onCustomerDataChange,
        }),
      {
        initialProps: { customerProfile, taxIds, onCustomerDataChange: vi.fn() },
      }
    )

    expect(result.current.addressCountry).toBe('US')
    expect(result.current.form.getValues()).toEqual({
      taxIds: [makeTaxId()],
    })
    expect(result.current.isDirty).toBe(false)
  })

  it('returns validation errors when the seeded address is incomplete', async () => {
    const customerProfile = makeCustomerProfile({
      billing_name: '',
      address: {
        line1: '',
        line2: '',
        city: '',
        state: '',
        postal_code: '',
        country: '',
      },
    })

    const { result } = renderHook(
      ({ customerProfile, onCustomerDataChange }: HookPropsWithoutTaxId) =>
        useBillingCustomerDataForm({
          customerProfile,
          onCustomerDataChange,
        }),
      {
        initialProps: { customerProfile, onCustomerDataChange: vi.fn() },
      }
    )

    await expect(submitHook(result.current.handleSubmit)).resolves.toEqual({
      status: 'error',
      message: 'Full name is required.',
    })
  })

  it('blocks submit when Stripe marks the address element as incomplete', async () => {
    const onCustomerDataChange = vi.fn()
    const customerProfile = makeCustomerProfile()

    const { result } = renderHook(
      ({ customerProfile, onCustomerDataChange }: HookPropsWithoutTaxId) =>
        useBillingCustomerDataForm({
          customerProfile,
          onCustomerDataChange,
        }),
      {
        initialProps: { customerProfile, onCustomerDataChange },
      }
    )

    act(() => {
      result.current.onAddressChange(
        makeAddressChangeEvent({
          complete: false,
          address: { postal_code: 'ABCDE' },
        })
      )
    })

    await expect(submitHook(result.current.handleSubmit)).resolves.toEqual({
      status: 'error',
      message: 'Please enter a valid billing address.',
    })
    expect(onCustomerDataChange).not.toHaveBeenCalled()
  })

  it('submits the seeded address for tax-id-only updates', async () => {
    const onCustomerDataChange = vi.fn()
    const customerProfile = makeCustomerProfile()

    const { result } = renderHook(
      ({ customerProfile, onCustomerDataChange }: HookPropsWithoutTaxId) =>
        useBillingCustomerDataForm({
          customerProfile,
          onCustomerDataChange,
        }),
      {
        initialProps: { customerProfile, onCustomerDataChange },
      }
    )

    act(() => {
      result.current.form.setValue('taxIds', [makeTaxId()], { shouldDirty: true })
    })

    await waitFor(() => expect(result.current.isDirty).toBe(true))
    const submitResult = await submitHook(result.current.handleSubmit)
    expect(submitResult.status).toBe('success')
    if (submitResult.status !== 'success') {
      throw new Error('Expected successful submit result')
    }
    act(() => {
      result.current.markCurrentValuesAsSaved(
        submitResult.submittedState.addressValue,
        submitResult.submittedState.taxIdValues
      )
    })

    expect(onCustomerDataChange).toHaveBeenCalledWith({
      address: customerProfile.address,
      billing_name: 'Acme Inc',
      tax_ids: [
        {
          type: 'us_ein',
          value: '12-3456789',
          country: 'US',
        },
      ],
    })
    expect(result.current.isDirty).toBe(false)
  })

  it('submits an empty list after an existing tax ID is removed', async () => {
    const onCustomerDataChange = vi.fn()
    const customerProfile = makeCustomerProfile()
    const taxIds: readonly CustomerTaxId[] = [makeTaxId()]

    const { result } = renderHook(
      ({ customerProfile, taxIds, onCustomerDataChange }: HookPropsWithTaxId) =>
        useBillingCustomerDataForm({
          customerProfile,
          taxIds,
          onCustomerDataChange,
        }),
      {
        initialProps: { customerProfile, taxIds, onCustomerDataChange },
      }
    )

    act(() => {
      result.current.form.setValue('taxIds', [], { shouldDirty: true })
    })

    await waitFor(() => expect(result.current.isDirty).toBe(true))
    const submitResult = await submitHook(result.current.handleSubmit)
    expect(submitResult).toEqual({
      status: 'success',
      submittedState: {
        addressValue: {
          name: 'Acme Inc',
          address: customerProfile.address,
        },
        taxIdValues: {
          taxIds: [],
        },
      },
    })

    expect(onCustomerDataChange).toHaveBeenCalledWith({
      address: customerProfile.address,
      billing_name: 'Acme Inc',
      tax_ids: [],
    })
  })

  it('keeps a removed tax ID cleared after an intermediate rerender during save', async () => {
    const customerProfile = makeCustomerProfile()
    const taxIds: readonly CustomerTaxId[] = [makeTaxId()]
    let rerenderHook: ((props: HookPropsWithTaxId) => void) | undefined

    const onCustomerDataChange: CustomerChangeHandler = vi.fn(async () => {
      rerenderHook?.({
        customerProfile: makeCustomerProfile({
          address: {
            ...customerProfile.address,
            line1: '500 Market St',
          },
        }),
        taxIds,
        onCustomerDataChange,
      })
      await Promise.resolve()
    })

    const { result, rerender } = renderHook(
      ({ customerProfile, taxIds, onCustomerDataChange }: HookPropsWithTaxId) =>
        useBillingCustomerDataForm({
          customerProfile,
          taxIds,
          onCustomerDataChange,
        }),
      {
        initialProps: { customerProfile, taxIds, onCustomerDataChange },
      }
    )

    rerenderHook = rerender

    act(() => {
      result.current.form.setValue('taxIds', [], { shouldDirty: true })
    })

    const submitResult = await submitHook(result.current.handleSubmit)
    expect(submitResult.status).toBe('success')
    if (submitResult.status !== 'success') {
      throw new Error('Expected successful submit result')
    }

    act(() => {
      result.current.markCurrentValuesAsSaved(
        submitResult.submittedState.addressValue,
        submitResult.submittedState.taxIdValues
      )
    })

    expect(result.current.form.getValues()).toEqual({
      taxIds: [],
    })
  })

  it('uses the latest address element value when building the submit payload', async () => {
    const onCustomerDataChange = vi.fn()
    const customerProfile = makeCustomerProfile()
    const taxIds = [makeTaxId({ type: 'eu_vat', value: '12345678', country: 'AT' })]

    const { result } = renderHook(
      ({ customerProfile, taxIds, onCustomerDataChange }: HookPropsWithTaxId) =>
        useBillingCustomerDataForm({
          customerProfile,
          taxIds,
          onCustomerDataChange,
        }),
      {
        initialProps: { customerProfile, taxIds, onCustomerDataChange },
      }
    )

    act(() => {
      result.current.onAddressChange(
        makeAddressChangeEvent({
          name: 'Updated GmbH',
          address: { country: 'AT', city: 'Vienna', postal_code: '1010' },
        })
      )
      result.current.form.setValue('taxIds', taxIds, { shouldDirty: true })
    })

    await waitFor(() => expect(result.current.addressCountry).toBe('AT'))
    const submitResult = await submitHook(result.current.handleSubmit)
    expect(submitResult).toEqual({
      status: 'success',
      submittedState: {
        addressValue: {
          name: 'Updated GmbH',
          address: {
            line1: '500 Market St',
            line2: '',
            city: 'Vienna',
            state: 'CA',
            postal_code: '1010',
            country: 'AT',
          },
        },
        taxIdValues: {
          taxIds,
        },
      },
    })

    expect(onCustomerDataChange).toHaveBeenCalledWith({
      address: {
        line1: '500 Market St',
        line2: undefined,
        city: 'Vienna',
        state: 'CA',
        postal_code: '1010',
        country: 'AT',
      },
      billing_name: 'Updated GmbH',
      tax_ids: [
        {
          type: 'eu_vat',
          value: 'ATU12345678',
          country: 'AT',
        },
      ],
    })
  })

  it('submits an updated address without changing a missing tax ID', async () => {
    const onCustomerDataChange = vi.fn()
    const customerProfile = makeCustomerProfile()

    const { result } = renderHook(
      ({ customerProfile, onCustomerDataChange }: HookPropsWithoutTaxId) =>
        useBillingCustomerDataForm({
          customerProfile,
          onCustomerDataChange,
        }),
      {
        initialProps: { customerProfile, onCustomerDataChange },
      }
    )

    act(() => {
      result.current.onAddressChange(
        makeAddressChangeEvent({
          name: 'Updated Company',
          address: { city: 'Los Angeles', state: 'CA', postal_code: '90001' },
        })
      )
    })

    expect(result.current.isDirty).toBe(true)
    const submitResult = await submitHook(result.current.handleSubmit)
    expect(submitResult).toEqual({
      status: 'success',
      submittedState: {
        addressValue: {
          name: 'Updated Company',
          address: {
            line1: '500 Market St',
            line2: '',
            city: 'Los Angeles',
            state: 'CA',
            postal_code: '90001',
            country: 'US',
          },
        },
        taxIdValues: {
          taxIds: [],
        },
      },
    })

    expect(onCustomerDataChange).toHaveBeenCalledWith({
      address: {
        line1: '500 Market St',
        line2: undefined,
        city: 'Los Angeles',
        state: 'CA',
        postal_code: '90001',
        country: 'US',
      },
      billing_name: 'Updated Company',
      tax_ids: [],
    })
  })

  it('resets dirty state and restores the initial address payload', async () => {
    const onCustomerDataChange = vi.fn()
    const customerProfile = makeCustomerProfile()

    const { result } = renderHook(
      ({ customerProfile, onCustomerDataChange }: HookPropsWithoutTaxId) =>
        useBillingCustomerDataForm({
          customerProfile,
          onCustomerDataChange,
        }),
      {
        initialProps: { customerProfile, onCustomerDataChange },
      }
    )

    act(() => {
      result.current.onAddressChange(
        makeAddressChangeEvent({
          address: { city: 'Los Angeles', state: 'CA', postal_code: '90001' },
        })
      )
      result.current.form.setValue('taxIds', [makeTaxId()], { shouldDirty: true })
    })

    await waitFor(() => expect(result.current.isDirty).toBe(true))

    act(() => {
      result.current.handleReset()
    })

    expect(result.current.isDirty).toBe(false)
    expect(result.current.addressCountry).toBe('US')

    act(() => {
      result.current.form.setValue('taxIds', [makeTaxId()], { shouldDirty: true })
    })

    const submitResult = await submitHook(result.current.handleSubmit)
    expect(submitResult).toEqual({
      status: 'success',
      submittedState: {
        addressValue: {
          name: 'Acme Inc',
          address: customerProfile.address,
        },
        taxIdValues: {
          taxIds: [makeTaxId()],
        },
      },
    })

    expect(onCustomerDataChange).toHaveBeenLastCalledWith({
      address: customerProfile.address,
      billing_name: 'Acme Inc',
      tax_ids: [
        {
          type: 'us_ein',
          value: '12-3456789',
          country: 'US',
        },
      ],
    })
  })

  it('syncs addressCountry when the customer profile loads after mount', async () => {
    const onCustomerDataChange = vi.fn<CustomerChangeHandler>()
    const initialProps: HookPropsHydrated = {
      customerProfile: undefined,
      onCustomerDataChange,
    }

    const { result, rerender } = renderHook(
      ({ customerProfile, onCustomerDataChange }: HookPropsHydrated) =>
        useBillingCustomerDataForm({
          customerProfile,
          onCustomerDataChange,
        }),
      {
        initialProps,
      }
    )

    expect(result.current.addressCountry).toBeUndefined()

    rerender({
      onCustomerDataChange,
      customerProfile: makeCustomerProfile({
        address: {
          line1: 'Schonhauser Allee 1',
          line2: '',
          city: 'Berlin',
          state: 'BE',
          postal_code: '10119',
          country: 'DE',
        },
      }),
    })

    await waitFor(() => expect(result.current.addressCountry).toBe('DE'))
  })

  it('keeps the other saved ID when one value changes and clears both on a country change', async () => {
    const customerProfile = makeCustomerProfile({
      address: { country: 'CA', line1: '123 Main St' },
    })
    const taxIds = [
      { country: 'CA', type: 'ca_gst_hst', value: '123456789RT0001' },
      { country: 'CA', type: 'ca_qst', value: '1234567890TQ0001' },
    ]
    const onCustomerDataChange = vi.fn()
    const { result } = renderHook(() =>
      useBillingCustomerDataForm({ customerProfile, taxIds, onCustomerDataChange })
    )

    act(() => {
      result.current.form.setValue('taxIds.1.value', ' 1234567890TQ0002 ', { shouldDirty: true })
    })
    await submitHook(result.current.handleSubmit)
    expect(onCustomerDataChange).toHaveBeenCalledWith(
      expect.objectContaining({
        tax_ids: [taxIds[0], { ...taxIds[1], value: '1234567890TQ0002' }],
      })
    )

    act(() => result.current.onAddressChange(makeAddressChangeEvent({ address: { country: '' } })))
    act(() =>
      result.current.onAddressChange(makeAddressChangeEvent({ address: { country: 'US' } }))
    )
    expect(result.current.form.getValues().taxIds).toEqual([])
    act(() => result.current.handleReset())
    expect(result.current.form.getValues().taxIds).toEqual(taxIds)
    expect(result.current.isDirty).toBe(false)
  })

  it('does not save a partial list when the second tax ID is blank', async () => {
    const customerProfile = makeCustomerProfile({
      address: { country: 'CA', line1: '123 Main St' },
    })
    const taxIds = [{ country: 'CA', type: 'ca_gst_hst', value: '123456789RT0001' }]
    const onCustomerDataChange = vi.fn()
    const { result } = renderHook(() =>
      useBillingCustomerDataForm({ customerProfile, taxIds, onCustomerDataChange })
    )

    act(() => {
      result.current.form.setValue(
        'taxIds',
        [...taxIds, { country: 'CA', type: 'ca_qst', value: '  ' }],
        { shouldDirty: true }
      )
    })
    expect(await submitHook(result.current.handleSubmit)).toEqual({ status: 'invalid_tax_ids' })
    expect(onCustomerDataChange).not.toHaveBeenCalled()
    expect(result.current.form.getFieldState('taxIds.1.value').invalid).toBe(true)

    act(() =>
      result.current.onAddressChange(makeAddressChangeEvent({ address: { country: 'US' } }))
    )
    expect(result.current.form.getFieldState('taxIds.1.value').invalid).toBe(false)
  })
})
