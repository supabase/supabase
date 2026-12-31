import dayjs from 'dayjs'

import { NoticeDate } from '@/components/interfaces/Notices/NoticeDate'

export const RESTRICTION_MESSAGES = {
  GRACE_PERIOD: {
    title: 'Organization went over its plan quota',
    description: (date: string) => (
      <>
        Projects will be restricted from{' '}
        <NoticeDate date={date} label={dayjs(date).format('DD MMM, YYYY')} /> if your organization
        remains over quota.
      </>
    ),
    action: 'Review usage',
  },
  GRACE_PERIOD_OVER: {
    title: 'Grace period is over',
    description: 'Your projects will not be able to serve requests when you use up your quota.',
    action: 'Review billing',
  },
  RESTRICTED: {
    title: 'Services restricted',
    description:
      'Your projects are unable to serve requests as your organization has used up its quota.',
    action: 'Resolve billing issues',
  },
  OVERDUE_INVOICES: {
    title: 'Outstanding invoices',
    description: 'Pay your invoices to avoid service disruption.',
    action: 'Pay invoices',
  },
  OVERDUE_INVOICES_FROM_OTHER_ORGS: {
    title: 'Outstanding invoices in other organizations',
    description: ([firstOrg, ...remainingOrgs]: { name: string }[]) => {
      if (!firstOrg) return 'Pay outstanding invoices to avoid service disruption.'
      const others =
        remainingOrgs.length > 0
          ? ` and ${remainingOrgs.length} other${remainingOrgs.length === 1 ? '' : 's'}`
          : ''
      return `Pay invoices for ${firstOrg.name}${others} to avoid service disruption.`
    },
    action: 'Pay invoices',
  },
  MISSING_BILLING_INFORMATION: {
    title: 'Missing billing information',
    description: 'Add a billing address to avoid restrictions.',
    action: 'Add address',
  },
}
