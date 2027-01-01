import { useIsFeatureEnabled } from './useIsFeatureEnabled'
import type { Notice } from '@/components/interfaces/Notices/NoticeBadge'
import { RESTRICTION_MESSAGES } from '@/components/interfaces/Organization/restriction.constants'
import { useOverdueInvoicesQuery } from '@/data/invoices/invoices-overdue-query'
import { useOrganizationsQuery } from '@/data/organizations/organizations-query'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'

export function useOrganizationRestrictions() {
  const { data: org } = useSelectedOrganizationQuery()
  const { data: overdueInvoices = [] } = useOverdueInvoicesQuery()
  const { data: organizations = [] } = useOrganizationsQuery()

  const warnings: Notice[] = []

  const billingEnabled = useIsFeatureEnabled('billing:all')
  if (!billingEnabled) {
    return { restriction: undefined, warnings, org }
  }

  const restriction: Notice | undefined =
    org?.restriction_status === 'restricted'
      ? {
          id: 'restricted',
          variant: 'danger',
          title: RESTRICTION_MESSAGES.RESTRICTED.title,
          description: RESTRICTION_MESSAGES.RESTRICTED.description,
          action: {
            label: RESTRICTION_MESSAGES.RESTRICTED.action,
            href: `/org/${org.slug}/billing`,
          },
        }
      : undefined

  // the order is the priority, because a list shows its notices in this order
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
    warnings.push({
      id: 'overdue-invoices',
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
    warnings.push({
      id: 'overdue-invoices-from-other-orgs',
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

  return { restriction, warnings, org }
}
