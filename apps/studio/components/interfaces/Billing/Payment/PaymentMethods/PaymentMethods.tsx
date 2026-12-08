import { SupportCategories } from '@supabase/shared-types/out/constants'
import { useParams } from '@tanstack/react-router'
import { CreditCardIcon, ExternalLinkIcon, PlusIcon } from 'lucide-react'
import { useState } from 'react'
import { useInView } from 'react-intersection-observer'
import { toast } from 'sonner'
import { Button } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import {
  PageSection,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import ChangePaymentMethodModal from './ChangePaymentMethodModal'
import CreditCard from './CreditCard'
import DeletePaymentMethodModal from './DeletePaymentMethodModal'
import AddNewPaymentMethodModal from '@/components/interfaces/Billing/Payment/AddNewPaymentMethodModal'
import { SupportLink } from '@/components/interfaces/Support/SupportLink'
import { AlertError } from '@/components/ui/AlertError'
import { FormPanel } from '@/components/ui/Forms/FormPanel'
import { FormSection, FormSectionContent } from '@/components/ui/Forms/FormSection'
import { NoPermission } from '@/components/ui/NoPermission'
import PartnerManagedResource from '@/components/ui/PartnerManagedResource'
import { isPartnerBillingOrganization } from '@/data/organizations/managed-by-utils'
import { useOrganizationPaymentMethodsQuery } from '@/data/organizations/organization-payment-methods-query'
import { useOrgSubscriptionQuery } from '@/data/subscriptions/org-subscription-query'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { MANAGED_BY } from '@/lib/constants/infrastructure'
import { getURL } from '@/lib/helpers'

const PaymentMethods = () => {
  const slug = useParams({ from: '/_app/org/$slug', select: (p) => p.slug })
  const { data: selectedOrganization } = useSelectedOrganizationQuery()
  const [selectedMethodForUse, setSelectedMethodForUse] = useState<any>()
  const [selectedMethodToDelete, setSelectedMethodToDelete] = useState<any>()
  const [showAddPaymentMethodModal, setShowAddPaymentMethodModal] = useState(false)

  const { ref, inView } = useInView({ triggerOnce: true })
  const { data: subscription } = useOrgSubscriptionQuery({ orgSlug: slug }, { enabled: inView })
  const {
    data: paymentMethods,
    error,
    isPending: isLoading,
    isError,
    isSuccess,
  } = useOrganizationPaymentMethodsQuery({ slug }, { enabled: inView })

  const { can: canReadPaymentMethods, isSuccess: isPermissionsLoaded } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.ORGANIZATION.BILLING_READ
  )
  const { can: canUpdatePaymentMethods } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.ORGANIZATION.BILLING_WRITE
  )
  const isPartnerBilledOrganization = isPartnerBillingOrganization(
    selectedOrganization?.billing_partner
  )
  const isStripeManagedOrganization =
    selectedOrganization?.managed_by === MANAGED_BY.STRIPE_PROJECTS
  return (
    <>
      <PageSection ref={ref} orientation="horizontal" className="pb-12">
        <PageSectionMeta>
          <PageSectionSummary>
            <PageSectionTitle>Payment Methods</PageSectionTitle>
            <PageSectionDescription>
              {isStripeManagedOrganization
                ? 'Billing for this organisation is handled through Stripe Projects.'
                : 'Payments for your subscription are made using the default card.'}
            </PageSectionDescription>
          </PageSectionSummary>
        </PageSectionMeta>
        <PageSectionContent className="flex flex-col gap-6">
          {selectedOrganization && isPartnerBilledOrganization ? (
            <PartnerManagedResource
              managedBy={selectedOrganization?.managed_by}
              resource="Payment Methods"
              cta={{
                installationId: selectedOrganization?.partner_id,
              }}
            />
          ) : isPermissionsLoaded && !canReadPaymentMethods ? (
            <NoPermission resourceText="view this organization's payment methods" />
          ) : (
            <>
              {isLoading && (
                <div className="space-y-2">
                  <ShimmeringLoader />
                  <ShimmeringLoader className="w-3/4" />
                  <ShimmeringLoader className="w-1/2" />
                </div>
              )}

              {isError && (
                <AlertError subject="Failed to retrieve payment methods" error={error as any} />
              )}

              {isSuccess && (
                <>
                  {subscription?.payment_method_type === 'invoice' && (
                    <Admonition
                      type="note"
                      layout="horizontal"
                      title="Payment is currently by invoice"
                      description={
                        isStripeManagedOrganization
                          ? 'You get a monthly invoice and payment link via email. Manage payment methods through Stripe Projects.'
                          : 'You get a monthly invoice and payment link via email. To change your payment method, please contact us via our support form.'
                      }
                      actions={
                        isStripeManagedOrganization ? (
                          <Button
                            asChild
                            key="stripe-projects-billing-docs"
                            iconRight={<ExternalLinkIcon size={14} />}
                          >
                            <a
                              href="https://docs.stripe.com/projects#manage-billing"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              View Stripe Projects docs
                            </a>
                          </Button>
                        ) : (
                          <Button asChild key="payment-method-support">
                            <SupportLink
                              queryParams={{
                                category: SupportCategories.BILLING,
                                subject: 'Request to change payment method',
                              }}
                            >
                              Contact support
                            </SupportLink>
                          </Button>
                        )
                      }
                    />
                  )}
                  <FormPanel
                    footer={
                      !isStripeManagedOrganization ? (
                        <div className="flex items-center justify-between py-4 px-8">
                          {!canUpdatePaymentMethods ? (
                            <p className="text-sm text-foreground-light">
                              You need additional permissions to manage payment methods
                            </p>
                          ) : (
                            <div />
                          )}
                          <Button
                            icon={<PlusIcon />}
                            disabled={!canUpdatePaymentMethods}
                            onClick={() => setShowAddPaymentMethodModal(true)}
                          >
                            Add new card
                          </Button>
                        </div>
                      ) : undefined
                    }
                  >
                    <FormSection>
                      <FormSectionContent fullWidth loading={false}>
                        {(paymentMethods?.data?.length ?? 0) === 0 ? (
                          <div className="flex items-center gap-2 opacity-50">
                            <CreditCardIcon size={16} strokeWidth={1.5} />
                            <p className="text-sm">No payment methods</p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {paymentMethods?.data?.map((paymentMethod) => (
                              <CreditCard
                                key={paymentMethod.id}
                                paymentMethod={paymentMethod}
                                canUpdatePaymentMethods={canUpdatePaymentMethods}
                                paymentMethodType={subscription?.payment_method_type}
                                setSelectedMethodForUse={setSelectedMethodForUse}
                                setSelectedMethodToDelete={setSelectedMethodToDelete}
                                paymentMethodCount={paymentMethods?.data.length ?? 0}
                                subscriptionPlan={subscription?.plan.id}
                              />
                            ))}
                          </div>
                        )}
                      </FormSectionContent>
                    </FormSection>
                  </FormPanel>
                </>
              )}
            </>
          )}
        </PageSectionContent>
      </PageSection>

      <AddNewPaymentMethodModal
        visible={showAddPaymentMethodModal}
        returnUrl={`${getURL()}/org/${slug}/billing`}
        onCancel={() => setShowAddPaymentMethodModal(false)}
        onConfirm={() => {
          setShowAddPaymentMethodModal(false)
          toast.success('Successfully added new payment method')
        }}
      />

      <ChangePaymentMethodModal
        selectedPaymentMethod={selectedMethodForUse}
        onClose={() => setSelectedMethodForUse(undefined)}
      />

      <DeletePaymentMethodModal
        selectedPaymentMethod={selectedMethodToDelete}
        onClose={() => setSelectedMethodToDelete(undefined)}
      />
    </>
  )
}

export default PaymentMethods
