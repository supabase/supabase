import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { CliLoginScreen } from '@/components/interfaces/CliLogin/CliLoginScreen'
import type { ProfileContextType } from '@/lib/profile'
import { customRender } from '@/tests/lib/custom-render'

const { createCliLoginSessionMock, track, mockUser } = vi.hoisted(() => ({
  createCliLoginSessionMock: vi.fn(),
  track: vi.fn(),
  mockUser: { current: null as { created_at?: string } | null },
}))

vi.mock('@/lib/telemetry/track', () => ({ useTrack: () => track }))

vi.mock('common', async (importOriginal) => ({
  ...(await importOriginal<typeof import('common')>()),
  useUser: () => mockUser.current,
}))

beforeEach(() => {
  track.mockClear()
  mockUser.current = { created_at: '2020-01-01T00:00:00Z' }
})

vi.mock('@/data/cli/login', () => ({
  createCliLoginSession: createCliLoginSessionMock,
}))

const DEFAULT_PROFILE_CONTEXT: ProfileContextType = {
  profile: {
    id: 1,
    auth0_id: 'auth0|test',
    gotrue_id: 'gotrue-test',
    username: 'testuser',
    primary_email: 'test@example.com',
    first_name: null,
    last_name: null,
    mobile: null,
    is_alpha_user: false,
    is_sso_user: false,
    disabled_features: [],
    free_project_limit: null,
  },
  error: null,
  isLoading: false,
  isError: false,
  isSuccess: true,
}

function renderScreen(props: Partial<Parameters<typeof CliLoginScreen>[0]> = {}) {
  const navigate = vi.fn()
  const result = customRender(
    <CliLoginScreen
      isLoggedIn
      sessionId="session-test"
      publicKey="public-key-test"
      tokenName="local-dev"
      navigate={navigate}
      {...props}
    />,
    { profileContext: DEFAULT_PROFILE_CONTEXT }
  )
  return { ...result, navigate }
}

describe('CliLoginScreen', () => {
  test('creates a session and routes to the device code', async () => {
    createCliLoginSessionMock.mockResolvedValue({ nonce: 'ABCDEFGH12345678' })
    const { navigate } = renderScreen()

    await waitFor(() => {
      expect(createCliLoginSessionMock).toHaveBeenCalledWith(
        'session-test',
        'public-key-test',
        'local-dev'
      )
    })
    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith('/cli/login?device_code=ABCDEFGH')
    })
  })

  test('renders ready state with verification code and copy control', async () => {
    const user = userEvent.setup()
    const writeText = vi.fn()
    vi.spyOn(window.document, 'hasFocus').mockReturnValue(true)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })

    const { container } = renderScreen({ deviceCode: 'ZXCV9876' })

    expect(container).toHaveTextContent('ZXCV9876')
    await user.click(screen.getByRole('button', { name: 'Copy code' }))
    expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument()
    expect(writeText).toHaveBeenCalledWith('ZXCV9876')
  })

  test('copies selected verification code as a single string', () => {
    renderScreen({ deviceCode: 'ZXCV9876' })

    const clipboardData = { setData: vi.fn() }
    const code = screen.getByLabelText('Verification code ZXCV9876')
    const copyEvent = new Event('copy', { bubbles: true })

    Object.defineProperty(copyEvent, 'clipboardData', {
      value: clipboardData,
    })
    code.dispatchEvent(copyEvent)

    expect(clipboardData.setData).toHaveBeenCalledWith('text/plain', 'ZXCV9876')
  })

  test('renders missing-params state without redirecting away', () => {
    renderScreen({ sessionId: undefined })

    expect(screen.getByText('Missing sign-in parameters')).toBeInTheDocument()
    expect(screen.getByText(/session_id/)).toBeInTheDocument()
  })

  test('renders creation error state in the card', async () => {
    createCliLoginSessionMock.mockRejectedValue(new Error('Session expired'))
    renderScreen()

    expect(await screen.findByText('Unable to create CLI sign-in')).toBeInTheDocument()
    expect(screen.getByText(/Session expired/)).toBeInTheDocument()
  })

  test('surfaces error messages from non-Error rejection shapes (openapi-fetch)', async () => {
    createCliLoginSessionMock.mockRejectedValue({
      message:
        'User can have up to 20 personal access tokens. Please remove the excess tokens to create new ones.',
      statusCode: 403,
    })
    renderScreen()

    expect(await screen.findByText('Unable to create CLI sign-in')).toBeInTheDocument()
    expect(screen.getByText(/User can have up to 20 personal access tokens/)).toBeInTheDocument()
    expect(screen.queryByText(/Unknown error/)).not.toBeInTheDocument()
  })

  test('POSTs once and still navigates after the parent re-renders during an in-flight POST', async () => {
    // Resolve manually so we can inject a re-render while the POST is in flight.
    let resolveSession: (value: { nonce: string }) => void = () => {}
    createCliLoginSessionMock.mockImplementation(
      () =>
        new Promise<{ nonce: string }>((resolve) => {
          resolveSession = resolve
        })
    )
    const { rerender, navigate: initialNavigate } = renderScreen()

    await waitFor(() => {
      expect(createCliLoginSessionMock).toHaveBeenCalledTimes(1)
    })

    // Parent re-renders mid-POST with a brand-new navigate ref. This was the
    // production hang: the cleanup would invalidate the success handler and
    // the ref guard would skip the retry, leaving the screen on the loader.
    const laterNavigate = vi.fn()
    rerender(
      <CliLoginScreen
        isLoggedIn
        sessionId="session-test"
        publicKey="public-key-test"
        tokenName="local-dev"
        navigate={laterNavigate}
      />
    )

    resolveSession({ nonce: 'ABCDEFGH12345678' })

    await waitFor(() => {
      expect(laterNavigate).toHaveBeenCalledWith('/cli/login?device_code=ABCDEFGH')
    })
    expect(initialNavigate).not.toHaveBeenCalled()
    expect(createCliLoginSessionMock).toHaveBeenCalledTimes(1)
  })

  test('still navigates when an effect dependency changes during an in-flight POST', async () => {
    let resolveSession: (value: { nonce: string }) => void = () => {}
    createCliLoginSessionMock.mockImplementation(
      () =>
        new Promise<{ nonce: string }>((resolve) => {
          resolveSession = resolve
        })
    )
    const { rerender, navigate } = renderScreen()

    await waitFor(() => {
      expect(createCliLoginSessionMock).toHaveBeenCalledTimes(1)
    })

    rerender(
      <CliLoginScreen
        isLoggedIn
        sessionId="session-test"
        publicKey="public-key-test"
        tokenName="renamed-token"
        navigate={navigate}
      />
    )

    resolveSession({ nonce: 'ABCDEFGH12345678' })

    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith('/cli/login?device_code=ABCDEFGH')
    })
    expect(createCliLoginSessionMock).toHaveBeenCalledTimes(1)
  })

  test('ignores a stale response after the session id changes', async () => {
    const resolvers: Array<(value: { nonce: string }) => void> = []
    createCliLoginSessionMock.mockImplementation(
      () =>
        new Promise<{ nonce: string }>((resolve) => {
          resolvers.push(resolve)
        })
    )
    const { rerender, navigate } = renderScreen()

    await waitFor(() => {
      expect(createCliLoginSessionMock).toHaveBeenCalledTimes(1)
    })

    rerender(
      <CliLoginScreen
        isLoggedIn
        sessionId="session-other"
        publicKey="public-key-test"
        tokenName="local-dev"
        navigate={navigate}
      />
    )

    await waitFor(() => {
      expect(createCliLoginSessionMock).toHaveBeenCalledTimes(2)
    })

    resolvers[0]({ nonce: 'STALE0001234' })
    resolvers[1]({ nonce: 'FRESH0001234' })

    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith('/cli/login?device_code=FRESH000')
    })
    expect(navigate).not.toHaveBeenCalledWith('/cli/login?device_code=STALE000')
  })

  describe('telemetry', () => {
    const loginSessionId = 'a1b2c3d4-0000-4000-8000-1234567890ab'

    test('tracks the session once it is created, as an existing account', async () => {
      createCliLoginSessionMock.mockResolvedValue({ nonce: 'ABCDEFGH12345678' })
      const { navigate } = renderScreen({ sessionId: loginSessionId })

      await waitFor(() => expect(navigate).toHaveBeenCalled())
      expect(track).toHaveBeenCalledTimes(1)
      expect(track).toHaveBeenCalledWith('cli_login_session_created', {
        isNewAccount: false,
        loginSessionId,
      })
    })

    test.each([
      { minutesAgo: 5, isNewAccount: true },
      { minutesAgo: 59, isNewAccount: true },
      { minutesAgo: 61, isNewAccount: false },
    ])(
      'marks an account created $minutesAgo minutes ago as new: $isNewAccount',
      async ({ minutesAgo, isNewAccount }) => {
        mockUser.current = {
          created_at: new Date(Date.now() - minutesAgo * 60 * 1000).toISOString(),
        }
        createCliLoginSessionMock.mockResolvedValue({ nonce: 'ABCDEFGH12345678' })
        const { navigate } = renderScreen({ sessionId: loginSessionId })

        await waitFor(() => expect(navigate).toHaveBeenCalled())
        expect(track).toHaveBeenCalledWith('cli_login_session_created', {
          isNewAccount,
          loginSessionId,
        })
      }
    )

    test('omits isNewAccount when the creation time is unknown', async () => {
      mockUser.current = { created_at: '' }
      createCliLoginSessionMock.mockResolvedValue({ nonce: 'ABCDEFGH12345678' })
      const { navigate } = renderScreen({ sessionId: loginSessionId })

      await waitFor(() => expect(navigate).toHaveBeenCalled())
      expect(track).toHaveBeenCalledWith('cli_login_session_created', {
        loginSessionId,
      })
    })

    test('sends nothing when the session request fails', async () => {
      createCliLoginSessionMock.mockRejectedValue(new Error('Session expired'))
      renderScreen()

      expect(await screen.findByText('Unable to create CLI sign-in')).toBeInTheDocument()
      expect(track).not.toHaveBeenCalled()
    })

    test.each([
      { sessionId: loginSessionId, expected: true },
      { sessionId: 'abc-123', expected: false },
      { sessionId: 'not a valid id!', expected: false },
    ])(
      'sends the session id on both events only when it is valid: $sessionId',
      async ({ sessionId, expected }) => {
        const loginSessionProperties = expected ? { loginSessionId: sessionId } : {}
        createCliLoginSessionMock.mockResolvedValue({ nonce: 'ABCDEFGH12345678' })
        const { navigate, rerender } = renderScreen({ sessionId })

        await waitFor(() => expect(navigate).toHaveBeenCalled())
        expect(track).toHaveBeenCalledWith('cli_login_session_created', {
          isNewAccount: false,
          ...loginSessionProperties,
        })

        // The code view's URL carries only device_code.
        rerender(<CliLoginScreen isLoggedIn deviceCode="ABCDEFGH" navigate={navigate} />)
        const copyEvent = new Event('copy', { bubbles: true })
        Object.defineProperty(copyEvent, 'clipboardData', { value: { setData: vi.fn() } })
        screen.getByLabelText('Verification code ABCDEFGH').dispatchEvent(copyEvent)

        expect(track).toHaveBeenLastCalledWith('cli_login_code_copied', {
          copyMethod: 'selection',
          isNewAccount: false,
          ...loginSessionProperties,
        })
      }
    )

    test('tracks a Copy button copy, without a session id when the code page is opened directly', async () => {
      const user = userEvent.setup()
      vi.spyOn(window.document, 'hasFocus').mockReturnValue(true)
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: vi.fn() },
      })
      renderScreen({ deviceCode: 'ZXCV9876' })

      await user.click(screen.getByRole('button', { name: 'Copy code' }))
      await waitFor(() =>
        expect(track).toHaveBeenCalledWith('cli_login_code_copied', {
          copyMethod: 'button',
          isNewAccount: false,
        })
      )
    })

    test('tracks a selection copy', () => {
      renderScreen({ deviceCode: 'ZXCV9876' })

      const copyEvent = new Event('copy', { bubbles: true })
      Object.defineProperty(copyEvent, 'clipboardData', { value: { setData: vi.fn() } })
      screen.getByLabelText('Verification code ZXCV9876').dispatchEvent(copyEvent)

      expect(track).toHaveBeenCalledWith('cli_login_code_copied', {
        copyMethod: 'selection',
        isNewAccount: false,
      })
    })
  })
})
