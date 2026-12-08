import { createFileRoute } from '@tanstack/react-router'

import { supportFormSearchSchema } from '@/components/interfaces/Support/SupportForm.utils'
import { SupportFormPage } from '@/components/interfaces/Support/SupportFormPage'
import { withAuth } from '@/hooks/misc/withAuth'

export const Route = createFileRoute('/_app/support/new')({
  validateSearch: supportFormSearchSchema,
  component: SupportNewRoute,
  // _app shell reads hideMobileMenu from leaf staticData and forwards it to
  // DefaultLayout.
  staticData: { hideMobileMenu: true },
})

function SupportNewRoute() {
  return <SupportPageWithAuth />
}

const SupportPageWithAuth = withAuth(SupportFormPage)
