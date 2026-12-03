import { createFileRoute, Navigate } from '@tanstack/react-router'

import {
  isPlaceholderOrgSlug,
  NewProjectWizard,
} from '@/components/interfaces/ProjectCreation/NewProjectWizard'
import { DefaultLayout } from '@/components/layouts/DefaultLayout'
import { useCustomContent } from '@/hooks/custom-content/useCustomContent'
import { useLastVisitedOrganization } from '@/hooks/misc/useLastVisitedOrganization'
import { withAuth } from '@/hooks/misc/withAuth'
import { buildStudioPageTitle } from '@/lib/page-title'

export const Route = createFileRoute('/new/$slug')({
  component: NewProjectRoute,
})

const StandaloneWizard = withAuth(NewProjectWizard)

// Project creation lives under its organization at /org/:slug/new. This URL stays for existing
// links (and database.new's /new/last-visited-org), and forwards there with its search params.
// Without an organization to place it under, it renders on its own.
function NewProjectRoute() {
  const { slug } = Route.useParams()
  const { lastVisitedOrganization } = useLastVisitedOrganization()
  const { appTitle } = useCustomContent(['app:title'])

  if (!isPlaceholderOrgSlug(slug)) {
    return <Navigate to="/org/$slug/new" params={{ slug }} search={true} replace />
  }
  if (slug === 'last-visited-org') {
    return lastVisitedOrganization ? (
      <Navigate
        to="/org/$slug/new"
        params={{ slug: lastVisitedOrganization }}
        search={true}
        replace
      />
    ) : (
      <Navigate to="/new/$slug" params={{ slug: '_' }} search={true} replace />
    )
  }

  return (
    <DefaultLayout hideMobileMenu>
      {/* The layout sets the visual header but not the browser tab title. */}
      <title>
        {buildStudioPageTitle({ section: 'New Project', brand: appTitle || 'Supabase' })}
      </title>
      <meta name="description" content="Supabase Studio" />
      <StandaloneWizard slug={slug} />
    </DefaultLayout>
  )
}
