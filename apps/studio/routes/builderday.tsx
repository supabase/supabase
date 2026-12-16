import { createFileRoute } from '@tanstack/react-router'

import { SitePageRedirect } from '@/components/interfaces/SignIn/SitePageRedirect'

export const Route = createFileRoute('/builderday')({
  component: BuilderDayRedirect,
})

function BuilderDayRedirect() {
  return <SitePageRedirect path="/builderday" />
}
