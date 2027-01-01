import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useIsLoggedIn } from 'common'
import { z } from 'zod'

import { CliLoginScreen } from '@/components/interfaces/CliLogin/CliLoginScreen'
import { withAuth } from '@/hooks/misc/withAuth'
import { buildStudioPageTitle } from '@/lib/page-title'
import { searchString } from '@/lib/search-params'

const CliLoginSearchSchema = z.object({
  device_code: searchString(),
  public_key: searchString(),
  session_id: searchString(),
  token_name: searchString(),
})

export const Route = createFileRoute('/_auth/cli/login')({
  validateSearch: CliLoginSearchSchema,
  component: CliLogin,
})

function CliLogin() {
  return <CliLoginPageWithAuth />
}

const PAGE_TITLE = buildStudioPageTitle({ section: 'Authorize CLI', brand: 'Supabase' })

function CliLoginPage() {
  const navigate = useNavigate()
  const { session_id, public_key, token_name, device_code } = Route.useSearch()
  const isLoggedIn = useIsLoggedIn()

  return (
    <>
      <title>{PAGE_TITLE}</title>
      <CliLoginScreen
        isLoggedIn={isLoggedIn}
        sessionId={session_id}
        publicKey={public_key}
        tokenName={token_name}
        deviceCode={device_code}
        navigate={(destination) => void navigate({ href: destination, replace: true })}
      />
    </>
  )
}

const CliLoginPageWithAuth = withAuth(CliLoginPage)
