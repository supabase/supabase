import { createFileRoute } from '@tanstack/react-router'
import { useEffect } from 'react'
import { z } from 'zod'

import { useGitHubAuthorizationCreateMutation } from '@/data/integrations/github-authorization-create-mutation'
import { searchString } from '@/lib/search-params'

const githubAuthorizeSearchSchema = z.object({
  code: searchString(),
  setup_action: searchString(),
  state: searchString(),
})

export const Route = createFileRoute('/integrations/github/authorize')({
  validateSearch: githubAuthorizeSearchSchema,
  component: GitHubIntegrationAuthorize,
})

// Top-level rather than under _app: this page renders bare, without
// AppLayout/DefaultLayout.
function GitHubIntegrationAuthorize() {
  const { code, state, setup_action } = Route.useSearch()

  const { mutate, isSuccess, isError, isPending } = useGitHubAuthorizationCreateMutation({
    onSuccess() {
      window.close()
    },
  })

  useEffect(() => {
    if (code && state) {
      mutate({ code, state })
    } else if (setup_action === 'install') {
      window.close()
    }
  }, [code, state, mutate, setup_action])

  return (
    <div className="h-screen flex flex-col justify-center items-center gap-4">
      <h2>Completing GitHub Authorization...</h2>

      {isSuccess && <p>You can now close this window.</p>}
      {isPending && <p>Authorizing...</p>}
      {isError && <p>Unable to authorize. Please try again.</p>}
    </div>
  )
}
