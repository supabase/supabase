import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { OrganizationInvite } from '@/components/interfaces/OrganizationInvite/OrganizationInvite'
import { buildStudioPageTitle } from '@/lib/page-title'
import { searchString } from '@/lib/search-params'

const JoinSearchSchema = z.object({
  slug: searchString(),
  token: searchString(),
})

export const Route = createFileRoute('/join')({
  validateSearch: JoinSearchSchema,
  component: JoinOrganizationPage,
})

const PAGE_TITLE = buildStudioPageTitle({ section: 'Join Organization', brand: 'Supabase' })

function JoinOrganizationPage() {
  return (
    <>
      <title>{PAGE_TITLE}</title>
      <OrganizationInvite />
    </>
  )
}
