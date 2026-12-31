import { LOCAL_STORAGE_KEYS } from 'common'

import { useIsFeatureEnabled } from './useIsFeatureEnabled'
import type { Notice } from '@/components/interfaces/Notices/NoticeBadge'
import { RESTRICTION_MESSAGES } from '@/components/interfaces/Organization/restriction.constants'
import {
  useOverdueInvoicesQuery,
  type OverdueInvoicesData,
} from '@/data/invoices/invoices-overdue-query'
import { useOrganizationsQuery } from '@/data/organizations/organizations-query'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'

// the count is in the id, so a new overdue invoice shows a dismissed notice again
const getOverdueNoticeId = (invoices: OverdueInvoicesData) =>
  `overdue-invoices-${invoices
    .map(
      ({ organization_id, overdue_invoice_count }) => `${organization_id}:${overdue_invoice_count}`
    )
    .sort()
    .join(',')}`

export function useOrganizationRestrictions() {
  const { data: org } = useSelectedOrganizationQuery()
  const { data: overdueInvoices = [] } = useOverdueInvoicesQuery()
  const { data: organizations = [] } = useOrganizationsQuery()
  const [dismissedIds, setDismissedIds, { isSuccess: isDismissedIdsLoaded }] = useLocalStorageQuery<
    string[]
  >(LOCAL_STORAGE_KEYS.BILLING_NOTICES_DISMISSED, [])

  const warnings: Notice[] = []

  const billingEnabled = useIsFeatureEnabled('billing:all')
  if (!billingEnabled) {
    return { warnings, org }
  }

  const addDismissible = (notice: Notice) => {
    if (!isDismissedIdsLoaded || dismissedIds.includes(notice.id)) return
    warnings.push({
      ...notice,
      onDismiss: () => setDismissedIds((ids) => [...ids, notice.id]),
    })
  }

  // the order is the priority, because a list shows its notices in this order
  if (org?.restriction_status === 'restricted') {
    const { title, description, action } = RESTRICTION_MESSAGES.RESTRICTED
    warnings.push({
      id: 'restricted',
      variant: 'danger',
      title,
      description,
      action: { label: action, href: `/org/${org.slug}/billing` },
    })
  }

  if (org?.restriction_status === 'grace_period_over') {
    const { title, description, action } = RESTRICTION_MESSAGES.GRACE_PERIOD_OVER
    warnings.push({
      id: 'grace-period-over',
      variant: 'warning',
      title,
      description,
      action: { label: action, href: `/org/${org.slug}/billing` },
    })
  }

  if (org?.restriction_status === 'grace_period') {
    const { title, description, action } = RESTRICTION_MESSAGES.GRACE_PERIOD
    warnings.push({
      id: 'grace-period',
      variant: 'warning',
      title,
      description: description(org.restriction_data?.['grace_period_end'] ?? ''),
      action: { label: action, href: `/org/${org.slug}/usage` },
    })
  }

  const thisOrgHasOverdueInvoices = overdueInvoices.filter(
    (invoice) => invoice.organization_id === org?.id
  )
  if (org && thisOrgHasOverdueInvoices.length > 0) {
    const { title, description, action } = RESTRICTION_MESSAGES.OVERDUE_INVOICES
    addDismissible({
      id: getOverdueNoticeId(thisOrgHasOverdueInvoices),
      variant: 'danger',
      title,
      description,
      action: { label: action, href: `/org/${org.slug}/billing#invoices` },
    })
  }

  const overdueInvoicesFromOtherOrgs = overdueInvoices.filter(
    (invoice) => invoice.organization_id !== org?.id
  )
  if (overdueInvoicesFromOtherOrgs.length > 0) {
    const overdueOrgIds = new Set(
      overdueInvoicesFromOtherOrgs.map((invoice) => invoice.organization_id)
    )
    const orgsWithOverdueInvoices = organizations.filter(({ id }) => overdueOrgIds.has(id))
    const { title, description, action } = RESTRICTION_MESSAGES.OVERDUE_INVOICES_FROM_OTHER_ORGS
    addDismissible({
      id: getOverdueNoticeId(overdueInvoicesFromOtherOrgs),
      variant: 'danger',
      title,
      description: description(orgsWithOverdueInvoices),
      action: {
        label: action,
        href:
          orgsWithOverdueInvoices.length > 0
            ? `/org/${orgsWithOverdueInvoices[0].slug}/billing#invoices`
            : '/organizations',
      },
    })
  }

  if (org?.organization_missing_address && org.plan.id !== 'free' && !org.billing_partner) {
    const { title, description, action } = RESTRICTION_MESSAGES.MISSING_BILLING_INFORMATION
    addDismissible({
      id: `missing-billing-information-${org.id}`,
      variant: 'warning',
      title,
      description,
      action: { label: action, href: `/org/${org.slug}/billing#address` },
    })
  }

  return { warnings, org }
}
