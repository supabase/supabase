/**
 * Set up as a separate component, as we need any component using stripe/elements to be wrapped in Elements.
 *
 * If Elements is on a higher level, we risk losing all form state in case a payment fails.
 */
import { AddressElement, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import {
  type PaymentMethod,
  StripeAddressElementChangeEvent,
  StripeAddressElementOptions,
  type SetupIntent,
  StripeError,
} from '@stripe/stripe-js'
import { HelpCircleIcon } from 'lucide-react'
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { Checkbox, Form, Tooltip, TooltipContent, TooltipTrigger } from 'ui'

import { TAX_IDS } from '@/components/interfaces/Organization/BillingSettings/BillingCustomerData/TaxID.constants'
import {
  getEffectiveTaxCountry,
  normalizeTaxIds,
} from '@/components/interfaces/Organization/BillingSettings/BillingCustomerData/TaxID.utils'
import {
  TaxIdFields,
  TaxIdSchema,
  type TaxIdFormValues,
} from '@/components/interfaces/Organization/BillingSettings/BillingCustomerData/TaxIdFields'
import type { BillingDetails, CustomerAddress, CustomerTaxId } from '@/data/organizations/types'
import { getURL } from '@/lib/helpers'

export type PaymentMethodElementRef = {
  confirmSetup: () => Promise<{ setupIntent: SetupIntent } | undefined>
  createPaymentMethod: () => Promise<
    | {
        paymentMethod: PaymentMethod
        address: CustomerAddress | null
        customerName: string | null
        taxIds?: readonly CustomerTaxId[]
      }
    | undefined
  >
  getFormValues: () => Promise<
    | {
        address: CustomerAddress
        customerName: string
        taxIds: readonly CustomerTaxId[]
      }
    | undefined
  >
}

export function failureReason(cardError: StripeError): string | undefined {
  const code = cardError.decline_code
  if (!code) {
    return cardError?.message
  }

  const internationalChargeInUsdHint = `Make sure to allow international payments in USD out of Singapore.`

  switch (code) {
    case 'do_not_honor':
    case 'transaction_not_allowed':
    case 'generic_decline':
    case 'stolen_card':
    case 'lost_card':
      return `Your card has been declined by your card issuer. Please contact your card issuer or try a different card. ${internationalChargeInUsdHint}`
    case 'expired_card':
      return 'Your card has expired. Please use a different card.'
    case 'insufficient_funds':
      return 'Your card has insufficient funds. Please make sure your account has sufficient funds or try a different card. Contact your card issuer if you believe this is an error.'
    case 'processing_error':
      return `There was an error processing the payment. Please try again later or use a different card. ${internationalChargeInUsdHint}`
    case 'card_velocity_exceeded':
      return `Your card has exceeded its transaction- or credit-limit. Please use a different card or contact your card issuer. ${internationalChargeInUsdHint}`
    case 'incorrect_cvc':
      return 'Your CVC was incorrect. Please try again or contact your card issuer if it persists.'
    case 'incorrect_number':
      return 'Your card number was incorrect. Please try again or contact your card issuer if it persists.'
    case 'card_not_supported':
      return 'Card not supported. Contact your card issuer to make sure your card can be used to make this type of purchase.'
  }

  return cardError?.message
}

export const NewPaymentMethodElement = forwardRef(
  (
    {
      email,
      readOnly,
      currentAddress,
      currentTaxIds,
      customerName,
      onBillingDetailsChange,
    }: {
      email?: string | null | undefined
      readOnly: boolean
      currentAddress?: CustomerAddress | null
      currentTaxIds?: readonly CustomerTaxId[]
      customerName?: string | undefined
      onBillingDetailsChange?: (details: BillingDetails | undefined) => void
    },
    ref
  ) => {
    const stripe = useStripe()
    const elements = useElements()

    const form = useForm<TaxIdFormValues>({
      defaultValues: { taxIds: [...(currentTaxIds ?? [])] },
    })
    const taxIds = useWatch({ control: form.control, name: 'taxIds' })
    const [purchasingAsBusiness, setPurchasingAsBusiness] = useState(!!currentTaxIds?.length)
    const [fullyLoaded, setFullyLoaded] = useState(false)
    const [addressEvent, setAddressEvent] = useState<StripeAddressElementChangeEvent>()
    const stripeAddress = addressEvent?.value
    const addressCountry = stripeAddress?.address.country || currentAddress?.country
    const hasTaxIdOptions = TAX_IDS.some((option) => option.countryIso2 === addressCountry)
    const showTaxIds = purchasingAsBusiness && (hasTaxIdOptions || taxIds.length > 0)
    const previousCountry = useRef(currentTaxIds?.length ? currentAddress?.country : undefined)

    const handleAddressChange = (event: StripeAddressElementChangeEvent) => {
      const country = event.value.address.country
      if (country && previousCountry.current !== country) {
        previousCountry.current = country
        const first = TAX_IDS.find((option) => option.countryIso2 === country)
        form.setValue(
          'taxIds',
          first ? [{ type: first.type, country: getEffectiveTaxCountry(first), value: '' }] : []
        )
      }
      setAddressEvent(event)
    }

    useEffect(() => {
      if (!onBillingDetailsChange) return
      if (!addressEvent?.complete) {
        onBillingDetailsChange(undefined)
        return
      }

      const { address } = addressEvent.value
      const completeIds = showTaxIds ? taxIds.filter((id) => id.type && id.value.trim()) : []
      onBillingDetailsChange({
        address: { ...address, line2: address.line2 || undefined },
        tax_ids: normalizeTaxIds(completeIds, address.country),
      })
    }, [addressEvent, showTaxIds, taxIds, onBillingDetailsChange])

    const getFormValues = async (): ReturnType<PaymentMethodElementRef['getFormValues']> => {
      if (!elements) return

      const result = TaxIdSchema.safeParse({ taxIds: showTaxIds ? form.getValues('taxIds') : [] })
      if (!result.success) {
        toast.error(result.error.issues[0].message)
        return
      }
      if (
        showTaxIds &&
        (!result.data.taxIds.length || result.data.taxIds.some((id) => id.value.length < 2))
      ) {
        toast.error('Enter a valid tax ID.')
        return
      }

      const { error } = await elements.submit()
      if (error) return
      const { value } = await elements.getElement('address')!.getValue()
      return {
        address: { ...value.address, line2: value.address.line2 || undefined },
        customerName: value.name,
        taxIds: normalizeTaxIds(result.data.taxIds, value.address.country),
      }
    }

    const createPaymentMethod = async (): ReturnType<
      PaymentMethodElementRef['createPaymentMethod']
    > => {
      if (!stripe || !elements) return
      const formValues = await getFormValues()
      if (!formValues) return

      // To avoid double 3DS confirmation, we just create the payment method here, as there might be a confirmation step while doing the actual payment
      const { error, paymentMethod } = await stripe.createPaymentMethod({
        elements,
      })
      if (error || paymentMethod == null) {
        toast.error(failureReason(error) ?? ' Failed to process card details', {
          dismissible: true,
          position: 'bottom-center',
          duration: 10_000,
        })
        return
      }

      return { paymentMethod, ...formValues }
    }

    const confirmSetup = async (): ReturnType<PaymentMethodElementRef['confirmSetup']> => {
      if (!stripe || !elements) return

      await elements.submit()

      const { error, setupIntent } = await stripe.confirmSetup({
        elements,
        redirect: 'if_required',
        confirmParams: { return_url: `${getURL()}/org/_/billing` },
      })

      if (error || setupIntent == null) {
        toast.error(failureReason(error) ?? ' Failed to process card details', {
          dismissible: true,
          position: 'bottom-center',
          duration: 10_000,
        })

        return
      }

      return { setupIntent }
    }

    useImperativeHandle(ref, () => ({
      createPaymentMethod,
      confirmSetup,
      getFormValues,
    }))

    const addressOptions: StripeAddressElementOptions = useMemo(
      () => ({
        mode: 'billing',
        autocomplete: {
          apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY!,
          mode: 'google_maps_api',
        },
        display: { name: purchasingAsBusiness ? 'organization' : 'full' },
        // Use live form state (stripeAddress) so the address survives remounts triggered
        // by the purchasingAsBusiness toggle (which changes the key prop). Without this,
        // the element resets to the original currentAddress prop, causing the country to
        // revert and the tax ID selector to fall out of sync.
        defaultValues: {
          address: stripeAddress?.address ?? currentAddress ?? undefined,
          name: stripeAddress?.name ?? customerName,
        },
      }),
      [purchasingAsBusiness]
    )

    return (
      <div className="space-y-2">
        <p className="text-sm text-foreground-lighter">
          Ensure CVC and postal code match your card’s records.
        </p>

        <PaymentElement
          options={{
            layout: 'tabs',
            wallets: { link: 'never' }, // prevent Stripe Link from auto-registering
            defaultValues: { billingDetails: { email: email ?? undefined } },
            readOnly,
          }}
        />

        {fullyLoaded && (
          <div className="flex items-center space-x-2 py-2 mt-4">
            <Checkbox
              id="business"
              checked={purchasingAsBusiness}
              disabled={readOnly}
              onCheckedChange={() => setPurchasingAsBusiness(!purchasingAsBusiness)}
            />
            <label htmlFor="business" className="text-foreground text-xs leading-none">
              I’m purchasing as a business
            </label>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircleIcon
                  size={14}
                  className="text-foreground-lighter hover:text-foreground transition"
                />
              </TooltipTrigger>
              <TooltipContent side="top" className="w-72">
                Check this only if you need a tax ID (e.g. US EIN, VAT, GST) on your invoice. You’ll
                be asked to enter it, and it’ll appear on a compliant business invoice. If you don’t
                have a tax ID, or don’t need one shown, leave this unchecked. You’ll still receive a
                receipt.
              </TooltipContent>
            </Tooltip>
          </div>
        )}

        {/*
          Stripe renders the AddressElement's "Full name" label inside its iframe and exposes
          no option to reword it (display.name only toggles full/split/organization), so the
          business-name case is spelled out here instead.
        */}
        {!purchasingAsBusiness && (
          <p className="text-sm text-foreground-lighter">
            Enter your full name or your business name
          </p>
        )}

        <AddressElement
          options={addressOptions}
          // Force reload after changing purchasingAsBusiness setting, it seems like the element does not reload otherwise
          key={`address-elements-${purchasingAsBusiness}`}
          onChange={handleAddressChange}
          onReady={() => setFullyLoaded(true)}
        />

        {showTaxIds && (
          <Form {...form}>
            <TaxIdFields form={form} addressCountry={addressCountry} required disabled={readOnly} />
          </Form>
        )}
      </div>
    )
  }
)

NewPaymentMethodElement.displayName = 'NewPaymentMethodElement'
