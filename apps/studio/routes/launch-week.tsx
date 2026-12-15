import { createFileRoute } from '@tanstack/react-router'

import { SitePageRedirect } from '@/components/interfaces/SignIn/SitePageRedirect'

export const Route = createFileRoute('/launch-week')({
  component: LaunchWeekRedirect,
})

function LaunchWeekRedirect() {
  return <SitePageRedirect path="/launch-week" />
}
