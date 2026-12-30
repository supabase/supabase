import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { platformComponents as components } from 'api-types'
import { describe, expect, test, vi } from 'vitest'

import { AccessTokenList } from './AccessTokenList'
import { Route as TokensRoute } from '@/routes/_app/account/tokens/index'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

type AccessToken = components['schemas']['AccessToken_Output']

const makeToken = (id: number, name: string): AccessToken => ({
  id,
  name,
  created_at: `2026-08-0${id}T00:00:00.000Z`,
  expires_at: null,
  last_used_at: null,
  token_alias: `sbp_alias${id}`,
})

const TOKENS = [makeToken(1, 'CI token'), makeToken(2, 'Local token')]

describe('AccessTokenList', () => {
  test.each([
    {
      scenario: 'no names match the filter',
      searchString: 'staging',
      tokens: TOKENS,
      message: 'Try a different token name or clear the filter',
    },
    {
      scenario: 'the account has no tokens',
      searchString: '',
      tokens: [],
      message: 'You do not have any tokens created yet',
    },
    {
      scenario: 'a filter is applied to an empty account',
      searchString: 'staging',
      tokens: [],
      message: 'You do not have any tokens created yet',
    },
  ])('shows the correct empty state when $scenario', async ({ searchString, tokens, message }) => {
    mockProjectGrantContext({ ref: 'default' })
    addAPIMock({
      method: 'get',
      path: '/platform/profile/access-tokens',
      response: tokens,
    })

    customRender(
      <AccessTokenList
        searchString={searchString}
        scopedTokensEnabled={false}
        onDeleteSuccess={vi.fn()}
      />,
      {
        initialUrl: '/account/tokens',
        routeId: '/_app/account/tokens/',
        searchValidator: TokensRoute.options.validateSearch,
      }
    )

    expect(await screen.findByText(message)).toBeVisible()
  })

  test('removes a deleted token even when the list endpoint still returns it', async () => {
    // The list keeps returning both tokens, as it can right after a delete
    addAPIMock({
      method: 'get',
      path: '/platform/profile/access-tokens',
      response: TOKENS,
    })
    addAPIMock({
      method: 'delete',
      path: '/platform/profile/access-tokens/:id',
      response: TOKENS[0],
    })
    const onDeleteSuccess = vi.fn()

    customRender(<AccessTokenList onDeleteSuccess={onDeleteSuccess} />, {
      initialUrl: '/account/tokens',
      routeId: '/_app/account/tokens/',
      searchValidator: TokensRoute.options.validateSearch,
    })

    expect(await screen.findByText('CI token')).toBeInTheDocument()

    const row = screen.getByText('CI token').closest('tr')!
    const rowMenu = within(row).getByRole('button', { name: 'More options' })
    fireEvent.pointerDown(rowMenu, { button: 0, ctrlKey: false })
    fireEvent.click(await screen.findByText('Delete token'))
    fireEvent.click(await screen.findByRole('button', { name: 'Delete' }))

    await waitFor(() => expect(onDeleteSuccess).toHaveBeenCalledWith(1))
    await waitFor(() => expect(screen.queryByText('CI token')).toBeNull())
    expect(screen.getByText('Local token')).toBeInTheDocument()
  })
})
