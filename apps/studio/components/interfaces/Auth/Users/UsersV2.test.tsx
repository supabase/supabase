import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'

import { UsersV2 } from './UsersV2'
import { Route } from '@/routes/project/$ref/auth/users'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer } from '@/tests/lib/msw'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

function renderUsers(search: string) {
  return customRender(<UsersV2 />, {
    routeId: '/project/$ref/auth/users',
    initialUrl: '/project/default/auth/users?' + search,
    searchValidator: Route.options.validateSearch,
    searchMiddlewares: Route.options.search?.middlewares,
  })
}

describe('Users empty state', () => {
  beforeEach(() => {
    mockProjectGrantContext({ ref: 'default' })
    mswServer.use(
      http.get('*/api/enabled-features-overrides', () =>
        HttpResponse.json<{ disabled_features: string[] }>({ disabled_features: [] })
      )
    )
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: ({ request }) => {
        const key = new URL(request.url).searchParams.get('key')
        if (key === 'users-count') {
          return HttpResponse.json<{ count: number; is_estimate: boolean }[]>([
            { count: 0, is_estimate: false },
          ])
        }
        return HttpResponse.json<[]>([])
      },
    })
  })

  it.each(['providers=github', 'keywords=alex&userType=verified&providers=github'])(
    'distinguishes no matches from an empty project and resets only the filters (%s)',
    async (filters) => {
      const user = userEvent.setup()
      const { router } = renderUsers(`filter=freeform&sortBy=email:asc&columns=email&${filters}`)

      expect(await screen.findByText('No users found')).toBeVisible()
      expect(screen.queryByText('No users in your project')).not.toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: 'Reset filters' }))

      expect(await screen.findByText('No users in your project')).toBeVisible()
      expect(screen.queryByRole('button', { name: 'Reset filters' })).not.toBeInTheDocument()
      expect(screen.getByRole('textbox')).toHaveValue('')
      expect(router.state.location.search).toEqual({
        filter: 'freeform',
        sortBy: 'email:asc',
        columns: 'email',
      })
    }
  )
})
