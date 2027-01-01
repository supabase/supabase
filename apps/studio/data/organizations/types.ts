import type { components } from 'api-types'

export type CustomerAddress = NonNullable<
  components['schemas']['CustomerResponse_Output']['address']
>
export type CustomerTaxId = components['schemas']['TaxIdResponse_Output']['tax_ids'][number]

export type BillingPreviewDetails = {
  address: CustomerAddress
  tax_ids: readonly CustomerTaxId[]
}

export type BillingDetails = BillingPreviewDetails & { billing_name: string }
