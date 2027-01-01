import { AddressElement } from '@stripe/react-stripe-js'
import type {
  StripeAddressElement,
  StripeAddressElementChangeEvent,
  StripeAddressElementOptions,
} from '@stripe/stripe-js'
import type { UseFormReturn } from 'react-hook-form'
import { cn } from 'ui'

import { TaxIdFields, type TaxIdFormValues } from './TaxIdFields'

interface BillingCustomerDataFormProps {
  form: UseFormReturn<TaxIdFormValues>
  disabled?: boolean
  className?: string
  addressOptions: StripeAddressElementOptions
  resetKey: number
  onAddressChange: (evt: StripeAddressElementChangeEvent) => void
  onAddressReady?: (element: StripeAddressElement) => void
  addressCountry?: string
}

export const BillingCustomerDataForm = ({
  form,
  disabled = false,
  className,
  addressOptions,
  resetKey,
  onAddressChange,
  onAddressReady,
  addressCountry,
}: BillingCustomerDataFormProps) => {
  return (
    <div className={cn('flex flex-col space-y-4', className)}>
      <div className={cn('relative', disabled && 'opacity-50')}>
        <AddressElement
          key={`billing-address-${resetKey}`}
          options={addressOptions}
          onChange={onAddressChange}
          onReady={onAddressReady}
        />
        {disabled && <div className="absolute inset-0 z-10 cursor-not-allowed" />}
      </div>

      <TaxIdFields form={form} disabled={disabled} addressCountry={addressCountry} />
    </div>
  )
}
