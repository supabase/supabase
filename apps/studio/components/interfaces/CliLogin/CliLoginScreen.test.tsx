import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { CliLoginScreen } from '@/components/interfaces/CliLogin/CliLoginScreen'
import type { ProfileContextType } from '@/lib/profile'
import { customRender } from '@/tests/lib/custom-render'

const { createCliLoginSessionMock, track, mockUser, mockFlags } = vi.hoisted(() => ({
  createCliLoginSessionMock: vi.fn(),
  track: vi.fn(),
  mockUser: { current: null as { id?: string; created_at?: string } | null },
  mockFlags: {
    current: {} as {
      hasLoaded?: boolean
      hasFlagsForSignedInUser?: boolean
      isConfigCatStale?: boolean
      configcat: Record<string, boolean | number | string | null>
      configcatEvaluated?: Record<string, boolean | number | string | null>
    },
  },
}))

vi.mock('@/lib/telemetry/track', () => ({ useTrack: () => track }))

vi.mock('common', async (importOriginal) => ({
  ...(await importOriginal<typeof import('common')>()),
  useUser: () => mockUser.current,
  useFeatureFlags: () => mockFlags.current,
}))

beforeEach(() => {
  track.mockClear()
  mockUser.current = { id: 'gotrue-test', created_at: '2020-01-01T00:00:00Z' }
  mockFlags.current = { hasLoaded: true, hasFlagsForSignedInUser: true, configcat: {} }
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

const APPROVE_STEP_TEXT = 'Full access to every organization'

/** Records whether the Approve step was ever in the document, including between two renders. */
function watchForApproveStep() {
  let wasShown = false
  const check = (records: MutationRecord[]) => {
    const added = records.flatMap((record) => Array.from(record.addedNodes))
    if (added.some((node) => node.textContent?.includes(APPROVE_STEP_TEXT))) wasShown = true
  }
  const observer = new MutationObserver(check)
  observer.observe(document.body, { childList: true, subtree: true, characterData: true })
  return () => {
    check(observer.takeRecords())
    observer.disconnect()
    return wasShown
  }
}

function clickAuthorize() {
  fireEvent.click(screen.getByRole('button', { name: 'Authorize' }))
}

describe('CliLoginScreen', () => {
  test('creates no token until Authorize is clicked, then creates one and routes to the code', async () => {
    createCliLoginSessionMock.mockResolvedValue({ nonce: 'ABCDEFGH12345678' })
    const { navigate } = renderScreen()

    expect(await screen.findByRole('button', { name: 'Authorize' })).toBeInTheDocument()
    expect(screen.getByText('Full access to every organization')).toBeInTheDocument()
    expect(screen.getByText('Never')).toBeInTheDocument()
    expect(createCliLoginSessionMock).not.toHaveBeenCalled()

    clickAuthorize()

    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith('/cli/login?device_code=ABCDEFGH')
    })
    expect(createCliLoginSessionMock).toHaveBeenCalledTimes(1)
    expect(createCliLoginSessionMock).toHaveBeenCalledWith(
      'session-test',
      'public-key-test',
      'local-dev'
    )
  })

  describe('rollout flag', () => {
    test('creates the token on load when the flag is explicitly off for this user', async () => {
      mockFlags.current.configcatEvaluated = { cliLoginAuthorizeStep: false }
      createCliLoginSessionMock.mockResolvedValue({ nonce: 'ABCDEFGH12345678' })
      const { navigate } = renderScreen()

      await waitFor(() => expect(navigate).toHaveBeenCalledWith('/cli/login?device_code=ABCDEFGH'))
      expect(createCliLoginSessionMock).toHaveBeenCalledTimes(1)
    })

    test('shows the loading state, never the Approve step, on the way to the automatic request', async () => {
      mockFlags.current = {
        hasLoaded: false,
        configcat: {},
        configcatEvaluated: { cliLoginAuthorizeStep: false },
      }
      let resolveSession: (value: { nonce: string }) => void = () => {}
      createCliLoginSessionMock.mockImplementation(
        () =>
          new Promise<{ nonce: string }>((resolve) => {
            resolveSession = resolve
          })
      )
      const wasApproveStepShown = watchForApproveStep()
      const { navigate, rerender } = renderScreen()
      expect(createCliLoginSessionMock).not.toHaveBeenCalled()

      mockFlags.current = { ...mockFlags.current, hasLoaded: true, hasFlagsForSignedInUser: true }
      rerender(
        <CliLoginScreen
          isLoggedIn
          sessionId="session-test"
          publicKey="public-key-test"
          navigate={navigate}
        />
      )
      await waitFor(() => expect(createCliLoginSessionMock).toHaveBeenCalledTimes(1))
      resolveSession({ nonce: 'ABCDEFGH12345678' })
      await waitFor(() => expect(navigate).toHaveBeenCalledWith('/cli/login?device_code=ABCDEFGH'))

      expect(wasApproveStepShown()).toBe(false)
    })

    describe('while the flags are not settled', () => {
      beforeEach(() => {
        vi.useFakeTimers()
      })
      afterEach(() => {
        vi.useRealTimers()
      })

      test.each([
        { name: 'flags have not loaded', flags: { hasLoaded: false } },
        { name: 'flags were fetched before sign-in', flags: { hasFlagsForSignedInUser: false } },
        { name: 'flags are being re-evaluated', flags: { isConfigCatStale: true } },
      ])('shows the Approve step after a timeout while $name', ({ flags }) => {
        mockFlags.current = {
          ...mockFlags.current,
          ...flags,
          configcatEvaluated: { cliLoginAuthorizeStep: false },
        }
        renderScreen()
        act(() => {
          vi.advanceTimersByTime(4999)
        })
        expect(screen.queryByText(APPROVE_STEP_TEXT)).not.toBeInTheDocument()

        act(() => {
          vi.advanceTimersByTime(1)
        })

        expect(screen.getByRole('button', { name: 'Authorize' })).toBeEnabled()
        expect(createCliLoginSessionMock).not.toHaveBeenCalled()
      })

      test('keeps waiting for the click when the flags load as off after the timeout', () => {
        mockFlags.current = { hasLoaded: false, configcat: {} }
        const { navigate, rerender } = renderScreen()
        act(() => {
          vi.advanceTimersByTime(5000)
        })

        mockFlags.current = {
          hasLoaded: true,
          hasFlagsForSignedInUser: true,
          configcat: {},
          configcatEvaluated: { cliLoginAuthorizeStep: false },
        }
        rerender(
          <CliLoginScreen
            isLoggedIn
            sessionId="session-test"
            publicKey="public-key-test"
            navigate={navigate}
          />
        )

        expect(screen.getByRole('button', { name: 'Authorize' })).toBeEnabled()
        expect(createCliLoginSessionMock).not.toHaveBeenCalled()
      })
    })

    test('keeps waiting for the click when the flags are re-evaluated as off after the Approve step showed', async () => {
      mockFlags.current.configcatEvaluated = { cliLoginAuthorizeStep: true }
      const { navigate, rerender } = renderScreen()
      const renderAgain = () =>
        rerender(
          <CliLoginScreen
            isLoggedIn
            sessionId="session-test"
            publicKey="public-key-test"
            navigate={navigate}
          />
        )
      expect(await screen.findByRole('button', { name: 'Authorize' })).toBeEnabled()

      mockFlags.current = { ...mockFlags.current, hasFlagsForSignedInUser: false }
      renderAgain()
      mockFlags.current = {
        ...mockFlags.current,
        hasFlagsForSignedInUser: true,
        configcatEvaluated: { cliLoginAuthorizeStep: false },
      }
      renderAgain()

      expect(screen.getByRole('button', { name: 'Authorize' })).toBeEnabled()
      expect(createCliLoginSessionMock).not.toHaveBeenCalled()
    })

    test('waits for the click when the flag does not exist', async () => {
      renderScreen()

      expect(await screen.findByRole('button', { name: 'Authorize' })).toBeEnabled()
      expect(createCliLoginSessionMock).not.toHaveBeenCalled()
    })

    test('waits for the click when only an override cookie turns the flag off', async () => {
      mockFlags.current.configcat = { cliLoginAuthorizeStep: false }
      mockFlags.current.configcatEvaluated = { cliLoginAuthorizeStep: true }
      renderScreen()

      expect(await screen.findByRole('button', { name: 'Authorize' })).toBeEnabled()
      expect(createCliLoginSessionMock).not.toHaveBeenCalled()
    })

    test('sends one request per session when the page moves between sessions', async () => {
      mockFlags.current.configcatEvaluated = { cliLoginAuthorizeStep: false }
      createCliLoginSessionMock.mockImplementation(() => new Promise(() => {}))
      const { navigate, rerender } = renderScreen()
      const renderSession = (sessionId: string) =>
        rerender(
          <CliLoginScreen
            isLoggedIn
            sessionId={sessionId}
            publicKey="public-key-test"
            navigate={navigate}
          />
        )
      await waitFor(() => expect(createCliLoginSessionMock).toHaveBeenCalledTimes(1))

      renderSession('session-other')
      await waitFor(() => expect(createCliLoginSessionMock).toHaveBeenCalledTimes(2))
      renderSession('session-test')

      expect(await screen.findByRole('button', { name: 'Authorize' })).toBeEnabled()
      expect(createCliLoginSessionMock).toHaveBeenCalledTimes(2)
    })

    test('sends one request when params drop out and come back mid-request', async () => {
      mockFlags.current.configcatEvaluated = { cliLoginAuthorizeStep: false }
      createCliLoginSessionMock.mockImplementation(() => new Promise(() => {}))
      const { navigate, rerender } = renderScreen()
      await waitFor(() => expect(createCliLoginSessionMock).toHaveBeenCalledTimes(1))

      rerender(<CliLoginScreen isLoggedIn sessionId="session-test" navigate={navigate} />)
      rerender(
        <CliLoginScreen
          isLoggedIn
          sessionId="session-test"
          publicKey="public-key-test"
          navigate={navigate}
        />
      )

      expect(screen.queryByText('Missing sign-in parameters')).not.toBeInTheDocument()
      expect(screen.queryByText(APPROVE_STEP_TEXT)).not.toBeInTheDocument()
      expect(createCliLoginSessionMock).toHaveBeenCalledTimes(1)
    })

    test('stays on the error after a failed request', async () => {
      mockFlags.current.configcatEvaluated = { cliLoginAuthorizeStep: false }
      createCliLoginSessionMock.mockRejectedValue(new Error('boom'))
      renderScreen()

      expect(await screen.findByText(/Sign-in didn't finish/)).toBeInTheDocument()
      expect(createCliLoginSessionMock).toHaveBeenCalledTimes(1)
    })
  })

  test('sends one request when Authorize is clicked twice', async () => {
    createCliLoginSessionMock.mockImplementation(() => new Promise(() => {}))
    renderScreen()

    const authorize = await screen.findByRole('button', { name: 'Authorize' })
    // Both clicks land before React re-renders the button as disabled.
    act(() => {
      authorize.click()
      authorize.click()
    })

    expect(await screen.findByRole('button', { name: 'Authorizing...' })).toBeInTheDocument()
    expect(createCliLoginSessionMock).toHaveBeenCalledTimes(1)
  })

  test('shows an error when the response has no code', async () => {
    createCliLoginSessionMock.mockResolvedValue({})
    const { navigate } = renderScreen()
    clickAuthorize()

    expect(await screen.findByText(/did not return a code/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to dashboard' })).toBeInTheDocument()
    expect(navigate).not.toHaveBeenCalled()
  })

  test('stays on Authorizing when the page re-renders with new params mid-request', async () => {
    createCliLoginSessionMock.mockImplementation(() => new Promise(() => {}))
    const { navigate, rerender } = renderScreen()
    clickAuthorize()
    expect(await screen.findByRole('button', { name: 'Authorizing...' })).toBeInTheDocument()

    rerender(
      <CliLoginScreen
        isLoggedIn
        sessionId="session-test"
        publicKey="public-key-changed"
        tokenName="local-dev"
        navigate={navigate}
      />
    )

    expect(screen.getByRole('button', { name: 'Authorizing...' })).toBeInTheDocument()
    expect(createCliLoginSessionMock).toHaveBeenCalledTimes(1)
  })

  test('never shows the token name', async () => {
    createCliLoginSessionMock.mockResolvedValue({ nonce: 'ABCDEFGH12345678' })
    const { navigate, rerender } = renderScreen()
    expect(screen.queryByText(/local-dev/)).not.toBeInTheDocument()

    clickAuthorize()
    await waitFor(() => expect(navigate).toHaveBeenCalled())
    rerender(
      <CliLoginScreen isLoggedIn deviceCode="ABCDEFGH" tokenName="local-dev" navigate={navigate} />
    )

    expect(screen.queryByText(/local-dev/)).not.toBeInTheDocument()
  })

  test('keeps Authorize disabled until the account is known', () => {
    customRender(
      <CliLoginScreen
        isLoggedIn
        sessionId="session-test"
        publicKey="public-key-test"
        navigate={vi.fn()}
      />,
      {
        profileContext: {
          ...DEFAULT_PROFILE_CONTEXT,
          profile: undefined,
          isLoading: true,
          isSuccess: false,
        },
      }
    )

    const authorize = screen.getByRole('button', { name: 'Authorize' })
    expect(authorize).toBeDisabled()
    expect(screen.queryByText(/Couldn't load your account/)).not.toBeInTheDocument()
    fireEvent.click(authorize)
    expect(createCliLoginSessionMock).not.toHaveBeenCalled()
  })

  test('says the account is unavailable when the profile fails to load', () => {
    customRender(
      <CliLoginScreen
        isLoggedIn
        sessionId="session-test"
        publicKey="public-key-test"
        navigate={vi.fn()}
      />,
      {
        profileContext: {
          ...DEFAULT_PROFILE_CONTEXT,
          profile: undefined,
          isError: true,
          isSuccess: false,
        },
      }
    )

    expect(screen.getByText('Account unavailable')).toBeInTheDocument()
    expect(screen.getByText(/Couldn't load your account/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Authorize' })).toBeDisabled()
  })

  test('shows the account and enables Authorize while other profile data still loads', () => {
    customRender(
      <CliLoginScreen
        isLoggedIn
        sessionId="session-test"
        publicKey="public-key-test"
        navigate={vi.fn()}
      />,
      { profileContext: { ...DEFAULT_PROFILE_CONTEXT, isLoading: true } }
    )

    expect(screen.getByText('test@example.com')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Authorize' })).toBeEnabled()
    expect(screen.queryByText(/Couldn't load your account/)).not.toBeInTheDocument()
  })

  test('keeps Authorize disabled when the cached profile belongs to another account', () => {
    mockUser.current = { id: 'gotrue-other', created_at: '2020-01-01T00:00:00Z' }
    renderScreen()

    expect(screen.queryByText('test@example.com')).not.toBeInTheDocument()
    expect(screen.getByText('Account unavailable')).toBeInTheDocument()
    expect(screen.getByText(/Couldn't load your account/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Authorize' })).toBeDisabled()
  })

  test('keeps the request when params drop out and come back mid-request', async () => {
    let resolveSession: (value: { nonce: string }) => void = () => {}
    createCliLoginSessionMock.mockImplementation(
      () =>
        new Promise<{ nonce: string }>((resolve) => {
          resolveSession = resolve
        })
    )
    const { navigate, rerender } = renderScreen()
    clickAuthorize()
    expect(await screen.findByRole('button', { name: 'Authorizing...' })).toBeInTheDocument()

    rerender(<CliLoginScreen isLoggedIn sessionId="session-test" navigate={navigate} />)
    expect(screen.getByRole('button', { name: 'Authorizing...' })).toBeInTheDocument()

    rerender(
      <CliLoginScreen
        isLoggedIn
        sessionId="session-test"
        publicKey="public-key-test"
        navigate={navigate}
      />
    )
    expect(screen.getByRole('button', { name: 'Authorizing...' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Authorize' })).not.toBeInTheDocument()

    resolveSession({ nonce: 'ABCDEFGH12345678' })
    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith('/cli/login?device_code=ABCDEFGH')
    })
    expect(createCliLoginSessionMock).toHaveBeenCalledTimes(1)
  })

  test('keeps the request when the session id drops out mid-request', async () => {
    let resolveSession: (value: { nonce: string }) => void = () => {}
    createCliLoginSessionMock.mockImplementation(
      () =>
        new Promise<{ nonce: string }>((resolve) => {
          resolveSession = resolve
        })
    )
    const { navigate, rerender } = renderScreen()
    clickAuthorize()
    expect(await screen.findByRole('button', { name: 'Authorizing...' })).toBeInTheDocument()

    rerender(<CliLoginScreen isLoggedIn navigate={navigate} />)
    expect(screen.getByRole('button', { name: 'Authorizing...' })).toBeInTheDocument()
    expect(screen.queryByText('Missing sign-in parameters')).not.toBeInTheDocument()

    resolveSession({ nonce: 'ABCDEFGH12345678' })
    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith('/cli/login?device_code=ABCDEFGH')
    })
  })

  test('drops a late failure after the page moves to a different code', async () => {
    let rejectRequest: (reason: Error) => void = () => {}
    createCliLoginSessionMock.mockReturnValue(
      new Promise((_resolve, reject) => {
        rejectRequest = reject
      })
    )
    const { navigate, rerender } = renderScreen()
    clickAuthorize()

    rerender(<CliLoginScreen isLoggedIn deviceCode="ZXCV9876" navigate={navigate} />)
    await act(async () => rejectRequest(new Error('Session expired')))

    expect(screen.queryByText(/Sign-in didn't finish/)).not.toBeInTheDocument()
    expect(screen.getByLabelText('Verification code ZXCV9876')).toBeInTheDocument()
  })

  test('drops a late response after the page moves to a different code', async () => {
    let resolveRequest: (value: { nonce: string }) => void = () => {}
    createCliLoginSessionMock.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve
      })
    )
    const { navigate, rerender } = renderScreen()
    clickAuthorize()

    rerender(<CliLoginScreen isLoggedIn deviceCode="ZXCV9876" navigate={navigate} />)
    await act(async () => resolveRequest({ nonce: 'ABCDEFGH12345678' }))

    expect(navigate).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Verification code ZXCV9876')).toBeInTheDocument()
  })

  test('does not carry the created-token line over to a different code', async () => {
    createCliLoginSessionMock.mockResolvedValue({ nonce: 'ABCDEFGH12345678' })
    const { navigate, rerender } = renderScreen()
    clickAuthorize()
    await waitFor(() => expect(navigate).toHaveBeenCalled())

    rerender(<CliLoginScreen isLoggedIn deviceCode="ZXCV9876" navigate={navigate} />)

    expect(screen.queryByText(/Token created/)).not.toBeInTheDocument()
  })

  test('offers no in-page retry after a failed request', async () => {
    createCliLoginSessionMock.mockRejectedValue(new Error('Session expired'))
    renderScreen()
    clickAuthorize()

    expect(await screen.findByText(/run supabase login again/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Authorize|Try again/ })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to dashboard' })).toBeInTheDocument()
    expect(createCliLoginSessionMock).toHaveBeenCalledTimes(1)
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

  test('does not claim a token was created when the code page is opened directly', () => {
    renderScreen({ deviceCode: 'ZXCV9876' })

    expect(screen.getByLabelText('Verification code ZXCV9876')).toBeInTheDocument()
    expect(screen.queryByText(/Token created/)).not.toBeInTheDocument()
  })

  test('shows what was created after this page creates the token', async () => {
    createCliLoginSessionMock.mockResolvedValue({ nonce: 'ABCDEFGH12345678' })
    const { navigate, rerender } = renderScreen()
    clickAuthorize()
    await waitFor(() => expect(navigate).toHaveBeenCalled())

    rerender(<CliLoginScreen isLoggedIn deviceCode="ABCDEFGH" navigate={navigate} />)

    expect(screen.getByText(/Token created for test@example.com/)).toBeInTheDocument()
  })

  test('keeps naming the account that authorized after the session changes account', async () => {
    createCliLoginSessionMock.mockResolvedValue({ nonce: 'ABCDEFGH12345678' })
    const { navigate, rerender } = renderScreen()
    clickAuthorize()
    await waitFor(() => expect(navigate).toHaveBeenCalled())

    mockUser.current = { id: 'gotrue-other' }
    rerender(<CliLoginScreen isLoggedIn deviceCode="ABCDEFGH" navigate={navigate} />)

    expect(screen.getByText(/Token created for test@example.com/)).toBeInTheDocument()
  })

  test('does not navigate when the request settles after the page unmounts', async () => {
    let resolveRequest: (value: { nonce: string }) => void = () => {}
    createCliLoginSessionMock.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve
      })
    )
    const { navigate, unmount } = renderScreen()
    clickAuthorize()
    unmount()

    resolveRequest({ nonce: 'ABCDEFGH12345678' })
    await Promise.resolve()
    await Promise.resolve()

    expect(navigate).not.toHaveBeenCalled()
    expect(track).not.toHaveBeenCalledWith('cli_login_session_created', expect.anything())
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

  test('renders the creation error in the card', async () => {
    createCliLoginSessionMock.mockRejectedValue(new Error('Session expired'))
    renderScreen()
    clickAuthorize()

    expect(await screen.findByText(/Sign-in didn't finish/)).toBeInTheDocument()
    expect(screen.getByText(/Session expired/)).toBeInTheDocument()
    expect(screen.getByText(/Check Access Tokens/)).toBeInTheDocument()
    expect(screen.queryByText(/no token was created/i)).not.toBeInTheDocument()
  })

  test('surfaces error messages from non-Error rejection shapes (openapi-fetch)', async () => {
    createCliLoginSessionMock.mockRejectedValue({
      message:
        'User can have up to 20 personal access tokens. Please remove the excess tokens to create new ones.',
      statusCode: 403,
    })
    renderScreen()
    clickAuthorize()

    expect(await screen.findByText(/Sign-in didn't finish/)).toBeInTheDocument()
    expect(screen.getByText(/User can have up to 20 personal access tokens/)).toBeInTheDocument()
    expect(screen.queryByText(/Unknown error/)).not.toBeInTheDocument()
  })

  test('sends one request and still navigates after the parent re-renders mid-request', async () => {
    // Resolve manually so we can inject a re-render while the POST is in flight.
    let resolveSession: (value: { nonce: string }) => void = () => {}
    createCliLoginSessionMock.mockImplementation(
      () =>
        new Promise<{ nonce: string }>((resolve) => {
          resolveSession = resolve
        })
    )
    const { rerender, navigate: initialNavigate } = renderScreen()
    clickAuthorize()

    await waitFor(() => {
      expect(createCliLoginSessionMock).toHaveBeenCalledTimes(1)
    })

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

  test('still navigates when a prop changes mid-request', async () => {
    let resolveSession: (value: { nonce: string }) => void = () => {}
    createCliLoginSessionMock.mockImplementation(
      () =>
        new Promise<{ nonce: string }>((resolve) => {
          resolveSession = resolve
        })
    )
    const { rerender, navigate } = renderScreen()
    clickAuthorize()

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
    clickAuthorize()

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
    clickAuthorize()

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
      clickAuthorize()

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
          id: 'gotrue-test',
          created_at: new Date(Date.now() - minutesAgo * 60 * 1000).toISOString(),
        }
        createCliLoginSessionMock.mockResolvedValue({ nonce: 'ABCDEFGH12345678' })
        const { navigate } = renderScreen({ sessionId: loginSessionId })
        clickAuthorize()

        await waitFor(() => expect(navigate).toHaveBeenCalled())
        expect(track).toHaveBeenCalledWith('cli_login_session_created', {
          isNewAccount,
          loginSessionId,
        })
      }
    )

    test('omits isNewAccount when the creation time is unknown', async () => {
      mockUser.current = { id: 'gotrue-test', created_at: '' }
      createCliLoginSessionMock.mockResolvedValue({ nonce: 'ABCDEFGH12345678' })
      const { navigate } = renderScreen({ sessionId: loginSessionId })
      clickAuthorize()

      await waitFor(() => expect(navigate).toHaveBeenCalled())
      expect(track).toHaveBeenCalledWith('cli_login_session_created', {
        loginSessionId,
      })
    })

    test('sends nothing when the session request fails', async () => {
      createCliLoginSessionMock.mockRejectedValue(new Error('Session expired'))
      renderScreen()
      clickAuthorize()

      expect(await screen.findByText(/Sign-in didn't finish/)).toBeInTheDocument()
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
        clickAuthorize()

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
