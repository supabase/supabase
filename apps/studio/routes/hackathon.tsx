import { createFileRoute } from '@tanstack/react-router'

import { SitePageRedirect } from '@/components/interfaces/SignIn/SitePageRedirect'

export const Route = createFileRoute('/hackathon')({
  component: HackathonRedirect,
})

function HackathonRedirect() {
  return <SitePageRedirect path="/hackathon" />
}
