import { createFileRoute } from '@tanstack/react-router'
import { useEffect } from 'react'
import { z } from 'zod'

import { BillingSettings } from '@/components/interfaces/Organization/BillingSettings/BillingSettings'
import {
  ORG_SETTINGS_PANEL_KEYS,
  UPGRADED_FROM_PLAN_IDS,
} from '@/components/interfaces/Organization/BillingSettings/useOrgSettingsPanel'
import { UnknownInterface } from '@/components/ui/UnknownInterface'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { searchEnum, searchString } from '@/lib/search-params'

const orgBillingSearchSchema = z.object({
  panel: searchEnum(ORG_SETTINGS_PANEL_KEYS),
  source: searchString(),
  upgradedFrom: searchEnum(UPGRADED_FROM_PLAN_IDS),
})

export const Route = createFileRoute('/_app/org/$slug/billing')({
  validateSearch: orgBillingSearchSchema,
  component: OrgBillingSettingsPage,
  staticData: {
    orgLayoutTitle: 'Billing',
  },
})

function OrgBillingSettingsPage() {
  const { slug } = Route.useParams()
  const panel = Route.useSearch({ select: (search) => search.panel })

  const showBilling = useIsFeatureEnabled('billing:all')

  useEffect(() => {
    if (panel) document.getElementById('billing-page-top')?.scrollIntoView({ behavior: 'smooth' })
  }, [panel])

  if (!showBilling) {
    return <UnknownInterface urlBack={`/org/${slug}`} />
  }

  return <BillingSettings />
}
