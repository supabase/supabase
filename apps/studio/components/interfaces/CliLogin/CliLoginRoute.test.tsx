import { render } from '@testing-library/react'
import type { ComponentType } from 'react'
import { expect, test, vi } from 'vitest'

import { Route } from '@/routes/_auth/cli/login'

const { navigate, screenProps } = vi.hoisted(() => ({
  navigate: vi.fn(),
  screenProps: { current: null as { navigate: (destination: string) => void } | null },
}))

vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-router')>()),
  useNavigate: () => navigate,
}))

vi.mock('common', async (importOriginal) => ({
  ...(await importOriginal<typeof import('common')>()),
  useIsLoggedIn: () => true,
  useParams: () => ({ session_id: 'session-test', public_key: 'public-key-test' }),
}))

vi.mock('@/hooks/misc/withAuth', () => ({
  withAuth: (Component: ComponentType) => Component,
}))

vi.mock('@/components/interfaces/CliLogin/CliLoginScreen', () => ({
  CliLoginScreen: (props: { navigate: (destination: string) => void }) => {
    screenProps.current = props
    return null
  },
}))

test('replaces the session URL in history when moving to the code', () => {
  const Component = Route.options.component as ComponentType
  render(<Component />)

  screenProps.current?.navigate('/cli/login?device_code=ABCDEFGH')

  expect(navigate).toHaveBeenCalledWith({
    href: '/cli/login?device_code=ABCDEFGH',
    replace: true,
  })
})
