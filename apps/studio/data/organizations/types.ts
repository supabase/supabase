import type { components } from 'api-types'

export type CustomerAddress = NonNullable<
  components['schemas']['CustomerResponse_Output']['address']
>
export type CustomerTaxId = components['schemas']['TaxIdResponse_Output']['tax_ids'][number]

export type BillingDetails = {
  address: CustomerAddress
  tax_ids: readonly CustomerTaxId[]
}
