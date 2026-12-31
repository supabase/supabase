import { screen } from '@testing-library/react'
import { AuthProvider, FeatureFlagContext } from 'common'
import { useCommands } from 'ui-patterns/CommandMenu'
import { beforeEach, describe, expect, it } from 'vitest'

import { useLayoutNavCommands } from './useLayoutNavCommands'
import { Route as SecretsRoute } from '@/routes/mcp/secrets'
import { customRender } from '@/tests/lib/custom-render'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

const NavigationCommands = () => {
  useLayoutNavCommands()
  const sections = useCommands()
  return (
    <ul>
      {sections.flatMap((section) =>
        section.commands.map((command) => (
          <li key={command.id}>
            {'route' in command ? <a href={command.route}>{command.name}</a> : command.name}
          </li>
        ))
      )}
    </ul>
  )
}

describe('project command targets', () => {
  it.each([
    ['/project/default?ref=other', 'default'],
    ['/mcp/secrets?ref=default', 'default'],
    ['/mcp/secrets?ref=bad%2Fref', '_'],
    ['/org/acme?ref=other', '_'],
  ])('resolves project commands on %s', async (initialUrl, ref) => {
    mockProjectGrantContext({ ref: 'default' })
    customRender(
      <AuthProvider alwaysLoggedIn>
        <NavigationCommands />
      </AuthProvider>,
      {
        initialUrl,
        ...(initialUrl.startsWith('/mcp/secrets')
          ? { routeId: '/mcp/secrets', searchValidator: SecretsRoute.options.validateSearch }
          : {}),
      }
    )
    expect(await screen.findByRole('link', { name: 'SQL Editor' })).toHaveAttribute(
      'href',
      `/project/${ref}/sql`
    )
    if (!initialUrl.startsWith('/project/')) {
      expect(screen.getByRole('link', { name: 'Connection string' })).toHaveAttribute(
        'href',
        `/project/${ref}?showConnect=true`
      )
    }
    if (ref === '_') expect(screen.queryByText('Run snippet...')).not.toBeInTheDocument()
    else expect(await screen.findByText('Run snippet...')).toBeInTheDocument()
  })
})

describe('Issues command discovery', () => {
  beforeEach(() => {
    mockProjectGrantContext({ ref: 'default' })
  })
  it.each([false, undefined, true])(
    'registers Issues commands only when enabled: %s',
    async (issuesInbox) => {
      customRender(
        <AuthProvider alwaysLoggedIn>
          <FeatureFlagContext.Provider
            value={{
              configcat: {
                ...(issuesInbox === undefined ? {} : { issuesInbox }),
                compute: false,
                healthAdvisor: true,
                platformWebhooks: false,
                ConfigDrift: false,
              },
              posthog: {},
            }}
          >
            <NavigationCommands />
          </FeatureFlagContext.Provider>
        </AuthProvider>
      )

      expect(await screen.findByText('Table Editor')).toBeInTheDocument()
      for (const name of ['Issues', 'Security issues', 'Performance issues', 'Health issues']) {
        expect(screen.queryByText(name) !== null).toBe(!!issuesInbox)
      }
      for (const [name, category] of [
        ['Security Advisor', 'security'],
        ['Performance Advisor', 'performance'],
        ['Health Advisor', 'health'],
      ]) {
        if (issuesInbox) expect(screen.queryByRole('link', { name })).not.toBeInTheDocument()
        else
          expect(screen.getByRole('link', { name })).toHaveAttribute(
            'href',
            `/project/default/advisors/${category}`
          )
      }
    }
  )
})
