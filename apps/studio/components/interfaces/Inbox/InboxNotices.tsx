import { Link } from '@tanstack/react-router'
import { useFlag, useParams } from 'common'

import { InboxNotice } from '@/components/interfaces/Inbox/InboxNotice'
import { getResourcesExceededLimitsOrg } from '@/components/ui/OveragesBanner/OveragesBanner.utils'
import { useOrgUsageQuery } from '@/data/usage/org-usage-query'
import { useLints } from '@/hooks/misc/useLints'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'

/**
 * Replaces the "Exceeding usage limits" badge that sat next to the project name.
 */
const UsageLimitNotice = () => {
  const { data: organization } = useSelectedOrganizationQuery()

  // Only plans without usage billing (Free, or Pro with a spend cap) can run over their limits.
  const { data: orgUsage } = useOrgUsageQuery(
    { orgSlug: organization?.slug },
    { enabled: organization?.usage_billing_enabled === false }
  )
  const isExceedingLimits = getResourcesExceededLimitsOrg(orgUsage?.usages ?? []).length > 0

  if (!organization || !isExceedingLimits) return null

  return (
    <InboxNotice
      id={`usage-limits-${organization.slug}`}
      variant="warning"
      title="Exceeding usage limits"
      description={
        <>
          {organization.name} is over its plan’s included usage.{' '}
          <Link to="/org/$slug/usage" params={{ slug: organization.slug }}>
            View usage
          </Link>
        </>
      }
    />
  )
}

const CriticalIssuesNotice = () => {
  const { ref } = useParams()
  const { errorLints } = useLints()
  const isIssuesInboxEnabled = useFlag('issuesInbox')

  const count = errorLints.length
  if (!ref || count === 0) return null

  const advice =
    count === 1
      ? 'Fix it to keep your project’s data safe.'
      : 'Fix them to keep your project’s data safe.'

  return (
    <InboxNotice
      // The count is part of the id so a new issue notifies again.
      id={`critical-issues-${ref}-${count}`}
      // The inbox lists each issue, so this only announces them.
      isSummary
      variant="danger"
      title={count === 1 ? '1 critical security issue' : `${count} critical security issues`}
      description={
        <>
          <span>{advice}</span>{' '}
          {isIssuesInboxEnabled ? (
            <Link to="/project/$ref/issues" params={{ ref }}>
              Review issues
            </Link>
          ) : (
            <Link to="/project/$ref/advisors/security" params={{ ref }}>
              Review issues
            </Link>
          )}
        </>
      }
    />
  )
}

/**
 * Prototype only: stand-ins for the announcements and maintenance windows a real feed
 * would deliver, so the inbox has something to show in every environment.
 */
const DemoNotices = () => (
  <>
    <InboxNotice
      id="demo-maintenance-window"
      variant="note"
      title="Upcoming maintenance"
      description={
        <>
          Shared pooler maintenance in us-east-1 on 12 Dec, 13:00 UTC. Connections may drop briefly.{' '}
          <a href="https://status.supabase.com" target="_blank" rel="noopener noreferrer">
            View details
          </a>
        </>
      }
      onDismiss={() => {}}
    />
    <InboxNotice
      id="demo-feature-announcement"
      category="changelog"
      variant="note"
      title="Scheduled backups can now be downloaded"
      description={
        <>
          Download any daily backup from the last 7 days.{' '}
          <a href="https://supabase.com/changelog" target="_blank" rel="noopener noreferrer">
            See what’s new
          </a>
        </>
      }
      onDismiss={() => {}}
    />
  </>
)

/**
 * Notices that have no banner of their own to replace.
 */
export const InboxNotices = () => (
  <>
    <CriticalIssuesNotice />
    <UsageLimitNotice />
    <DemoNotices />
  </>
)
