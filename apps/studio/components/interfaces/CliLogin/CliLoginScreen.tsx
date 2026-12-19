import { Link } from '@tanstack/react-router'
import { useFeatureFlags, useUser } from 'common'
import { TerminalIcon, TriangleAlertIcon } from 'lucide-react'
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import { Button, Card, CardContent } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { CliLoginSteps, type CliLoginStep } from './CliLoginSteps'
import {
  InterstitialLayout,
  LogoBox,
  LogoPair,
  SupabaseLogo,
} from '@/components/layouts/InterstitialLayout'
import CopyButton from '@/components/ui/CopyButton'
import { InlineLink } from '@/components/ui/InlineLink'
import { createCliLoginSession } from '@/data/cli/login'
import { useLatest } from '@/hooks/misc/useLatest'
import { useProfile } from '@/lib/profile'
import { useTrack } from '@/lib/telemetry/track'

const CliLogo = () => (
  <LogoBox className="bg-black">
    <TerminalIcon className="size-6 text-white" strokeWidth={2} />
  </LogoBox>
)

const CliLoginInterstitial = ({
  title,
  description,
  children,
}: {
  title: ReactNode
  description?: ReactNode
  children: ReactNode
}) => (
  <InterstitialLayout
    logo={<LogoPair left={<CliLogo />} right={<SupabaseLogo />} />}
    title={title}
    description={description}
  >
    <div className="px-6 pb-6">{children}</div>
  </InterstitialLayout>
)

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof (error as { message: unknown }).message === 'string'
  ) {
    return (error as { message: string }).message
  }
  return 'Unknown error'
}

const NEW_ACCOUNT_WINDOW_MS = 60 * 60 * 1000

function isRecentlyCreated(createdAt: string | undefined): boolean | undefined {
  const createdAtMs = createdAt ? Date.parse(createdAt) : NaN
  if (Number.isNaN(createdAtMs)) return undefined
  return Date.now() - createdAtMs < NEW_ACCOUNT_WINDOW_MS
}

const LOGIN_SESSION_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function getLoginSessionProperties(sessionId: string | undefined) {
  return sessionId && LOGIN_SESSION_ID_PATTERN.test(sessionId) ? { loginSessionId: sessionId } : {}
}

// A stuck flag fetch falls back to the click, never to a token created on load.
const FLAGS_TIMEOUT_MS = 5000

const PRIMARY_ACTION_LABEL = {
  authorize: 'Authorize',
  authorizing: 'Authorizing...',
} as const

type CliLoginStatus =
  | { _tag: 'loading' }
  | { _tag: 'authorize' }
  | { _tag: 'authorizing'; isAutomatic: boolean }
  | { _tag: 'ready'; deviceCode: string }
  | { _tag: 'missing-params'; missingParameters: string[] }
  | { _tag: 'error'; message?: string }

export const CliLoginScreen = ({
  isLoggedIn,
  sessionId,
  publicKey,
  tokenName,
  deviceCode,
  navigate,
}: {
  isLoggedIn: boolean
  sessionId?: string
  publicKey?: string
  tokenName?: string
  deviceCode?: string
  navigate: (destination: string) => void
}) => {
  const { profile, isLoading: isProfileLoading } = useProfile()
  const user = useUser()
  const track = useTrack()
  const [status, setStatus] = useState<CliLoginStatus>({ _tag: 'loading' })
  const pendingRequestRef = useRef<{ sessionId: string; accountName?: string } | undefined>(
    undefined
  )
  const [autoAuthorizedSessionIds, setAutoAuthorizedSessionIds] = useState<ReadonlySet<string>>(
    () => new Set()
  )
  const [flagWait, setFlagWait] = useState<'waiting' | 'settled' | 'timed-out'>('waiting')
  const navigateRef = useLatest(navigate)
  const [createdCode, setCreatedCode] = useState<{
    deviceCode: string
    sessionId: string
    accountName?: string
  }>()
  // The cached profile can outlive an account switch in another tab; the request uses the live session.
  const isProfileForSession = Boolean(user?.id) && profile?.gotrue_id === user?.id
  const displayName = isProfileForSession
    ? (profile?.primary_email ?? profile?.username)
    : undefined
  const isAccountPending = !displayName && isProfileLoading
  const flags = useFeatureFlags()
  // Only an explicit off, evaluated for this user, skips the click: a token created on load can't be taken back.
  const areFlagsSettled = Boolean(
    flags.hasLoaded && flags.hasFlagsForSignedInUser && !flags.isConfigCatStale
  )
  const isAuthorizeStepSkipped =
    areFlagsSettled &&
    flagWait !== 'timed-out' &&
    flags.configcatEvaluated?.cliLoginAuthorizeStep === false
  // The skeleton stays up until the flags say which path this is, so the flag-off path never shows the Approve step.
  const isAwaitingFlags = status._tag === 'authorize' && flagWait === 'waiting' && !areFlagsSettled
  // Moving to another session and back clears pendingRequestRef; one automatic request per session per mount.
  const isAutoAuthorizeDue =
    isAuthorizeStepSkipped &&
    status._tag === 'authorize' &&
    !!sessionId &&
    !autoAuthorizedSessionIds.has(sessionId)

  const getAccountProperties = () => {
    const isNewAccount = isRecentlyCreated(user?.created_at)
    return isNewAccount === undefined ? {} : { isNewAccount }
  }
  // The code view's URL has no session_id, so read the session this screen created.
  const trackCodeCopied = (copyMethod: 'button' | 'selection', deviceCode: string) =>
    track('cli_login_code_copied', {
      copyMethod,
      ...getAccountProperties(),
      ...getLoginSessionProperties(
        createdCode?.deviceCode === deviceCode ? createdCode.sessionId : undefined
      ),
    })

  useEffect(() => {
    if (!isLoggedIn) return
    if (deviceCode) {
      pendingRequestRef.current = undefined
      setStatus({ _tag: 'ready', deviceCode })
      return
    }

    // A request already sent owns the status until it settles, or until the page moves to another session.
    const pendingSessionId = pendingRequestRef.current?.sessionId
    if (pendingSessionId && (!sessionId || pendingSessionId === sessionId)) return

    const missingParameters = [
      !sessionId ? 'session_id' : undefined,
      !publicKey ? 'public_key' : undefined,
    ].filter(Boolean) as string[]

    if (missingParameters.length > 0) {
      pendingRequestRef.current = undefined
      setStatus({ _tag: 'missing-params', missingParameters })
      return
    }

    pendingRequestRef.current = undefined
    setStatus({ _tag: 'authorize' })
  }, [deviceCode, isLoggedIn, publicKey, sessionId])

  useEffect(
    () => () => {
      pendingRequestRef.current = undefined
    },
    []
  )

  // Each request creates a full-access, non-expiring token, so only a click or the rollout flag sends one.
  const handleAuthorize = async ({ isAutomatic = false }: { isAutomatic?: boolean } = {}) => {
    if (!sessionId || !publicKey) return
    // A second click lands before the disabled button re-renders.
    if (pendingRequestRef.current) return
    const request = { sessionId, accountName: displayName }
    pendingRequestRef.current = request
    setStatus({ _tag: 'authorizing', isAutomatic })

    try {
      const { nonce } = await createCliLoginSession(request.sessionId, publicKey, tokenName)
      if (pendingRequestRef.current !== request) return
      pendingRequestRef.current = undefined

      if (nonce) {
        track('cli_login_session_created', {
          ...getAccountProperties(),
          ...getLoginSessionProperties(request.sessionId),
        })
        const code = nonce.substring(0, 8)
        setCreatedCode({
          deviceCode: code,
          sessionId: request.sessionId,
          accountName: request.accountName,
        })
        navigateRef.current(`/cli/login?device_code=${code}`)
      } else {
        setStatus({ _tag: 'error', message: 'The CLI sign-in session did not return a code.' })
      }
    } catch (error: unknown) {
      if (pendingRequestRef.current !== request) return
      pendingRequestRef.current = undefined
      setStatus({ _tag: 'error', message: getErrorMessage(error) })
    }
  }

  useEffect(() => {
    if (flagWait !== 'waiting') return
    if (areFlagsSettled) {
      setFlagWait('settled')
      return
    }
    const timeout = setTimeout(() => setFlagWait('timed-out'), FLAGS_TIMEOUT_MS)
    return () => clearTimeout(timeout)
  }, [areFlagsSettled, flagWait])

  const authorizeForRollout = useEffectEvent(() => {
    if (!sessionId) return
    setAutoAuthorizedSessionIds((sessionIds) => new Set(sessionIds).add(sessionId))
    void handleAuthorize({ isAutomatic: true })
  })
  useEffect(() => {
    if (isAutoAuthorizeDue) authorizeForRollout()
  }, [isAutoAuthorizeDue])

  if (
    status._tag === 'loading' ||
    isAwaitingFlags ||
    isAutoAuthorizeDue ||
    (status._tag === 'authorizing' && status.isAutomatic)
  ) {
    return (
      <CliLoginInterstitial
        title={<ShimmeringLoader className="mx-auto h-7 w-32 max-w-full py-0" />}
        description={<ShimmeringLoader className="mx-auto h-4 w-56 max-w-full py-0" />}
      >
        <div className="flex flex-col gap-5">
          <Card className="shadow-none">
            <CardContent className="flex items-center gap-3 border-none px-4 py-3">
              <ShimmeringLoader className="size-8 shrink-0 rounded-full py-0" />
              <div className="min-w-0 flex-1 space-y-2">
                <ShimmeringLoader className="h-3 w-20 py-0" />
                <ShimmeringLoader className="h-4 w-40 max-w-full py-0" />
              </div>
            </CardContent>
          </Card>
          <ShimmeringLoader className="h-20 w-full rounded-lg py-0" />
        </div>
      </CliLoginInterstitial>
    )
  }

  if (status._tag === 'missing-params') {
    const isPlural = status.missingParameters.length > 1

    return (
      <CliLoginInterstitial
        title="Missing sign-in parameters"
        description="This Supabase CLI sign-in request cannot be authorized"
      >
        <div className="flex flex-col gap-3">
          <Admonition
            type="warning"
            description={`Open the browser sign-in flow from Supabase CLI again. The URL is missing parameter${
              isPlural ? 's' : ''
            }: ${status.missingParameters.join(', ')}.`}
          />
          <Button block asChild>
            <Link to="/organizations">Back to dashboard</Link>
          </Button>
        </div>
      </CliLoginInterstitial>
    )
  }

  if (status._tag === 'ready') {
    return (
      <CliLoginInterstitial
        title="Authorize Supabase CLI"
        description={<CliLoginSteps step="code" />}
      >
        <div className="flex flex-col gap-4">
          <p className="text-center text-sm text-foreground-light">
            Enter this code where you started the login.
          </p>
          <div className="flex flex-col items-center gap-3">
            <div
              aria-label={`Verification code ${status.deviceCode}`}
              className="flex w-full select-text items-center font-sans text-xl text-foreground"
              onCopy={(event) => {
                event.preventDefault()
                event.clipboardData.setData('text/plain', status.deviceCode)
                trackCodeCopied('selection', status.deviceCode)
              }}
            >
              {Array.from(status.deviceCode.padEnd(8, ' ')).map((character, index) => (
                <span
                  key={index}
                  className="flex h-11 flex-1 cursor-text select-text items-center justify-center border-y border-r border-input first:rounded-l-md first:border-l last:rounded-r-md"
                >
                  {character}
                </span>
              ))}
            </div>
            <CopyButton
              text={status.deviceCode}
              copyLabel="Copy code"
              copiedLabel="Copied"
              onCopied={() => trackCodeCopied('button', status.deviceCode)}
              variant="primary"
              size="tiny"
              className="w-full"
            />
          </div>

          {createdCode?.deviceCode === status.deviceCode && (
            <p className="rounded-md border border-muted bg-surface-75 px-3 py-2.5 text-center text-xs text-foreground-lighter">
              {createdCode.accountName
                ? `Token created for ${createdCode.accountName}\u00a0· every organization\u00a0· never expires`
                : 'Token created\u00a0· every organization\u00a0· never expires'}
            </p>
          )}

          <p className="text-center text-xs text-foreground-lighter">
            You can close this tab after entering the code. Manage this token in{' '}
            <InlineLink href="/account/tokens">Access Tokens</InlineLink>.
          </p>
        </div>
      </CliLoginInterstitial>
    )
  }

  const isAuthorizing = status._tag === 'authorizing'
  const step: CliLoginStep = status._tag === 'error' ? 'failed' : 'approve'

  return (
    <CliLoginInterstitial
      title="Authorize Supabase CLI"
      description={<CliLoginSteps step={step} />}
    >
      <div className="flex flex-col gap-4">
        {status._tag === 'error' && (
          <Admonition
            type="destructive"
            description={`Sign-in didn't finish. ${status.message ?? 'Unknown error'} Check Access Tokens for a token you don't recognize, then run supabase login again.`}
          />
        )}

        {status._tag !== 'error' && (
          <>
            <dl className="divide-y divide-muted rounded-md border bg-surface-75 text-sm">
              <div className="flex justify-between gap-3 px-3 py-2.5">
                <dt className="text-foreground-lighter">Signed in as</dt>
                <dd className="min-w-0 truncate text-right text-foreground">
                  {isAccountPending && <ShimmeringLoader className="ml-auto h-4 w-40 py-0" />}
                  {!isAccountPending && <span>{displayName ?? 'Account unavailable'}</span>}
                </dd>
              </div>
              <div className="flex justify-between gap-3 px-3 py-2.5">
                <dt className="text-foreground-lighter">Access</dt>
                <dd className="text-right text-warning">Full access to every organization</dd>
              </div>
              <div className="flex justify-between gap-3 px-3 py-2.5">
                <dt className="text-foreground-lighter">Expires</dt>
                <dd className="text-right text-warning">Never</dd>
              </div>
            </dl>
            {status._tag === 'authorize' && !displayName && !isAccountPending && (
              <Admonition
                type="warning"
                description="Couldn't load your account. Reload this page, or run supabase login again."
              />
            )}
            <p className="flex gap-2 text-sm text-foreground-light">
              <TriangleAlertIcon className="mt-0.5 size-4 shrink-0 text-warning" />
              Approve only if you started this login in your own terminal or AI agent.
            </p>
          </>
        )}

        {status._tag === 'error' && (
          <Button variant="default" size="medium" asChild>
            <Link to="/organizations">Back to dashboard</Link>
          </Button>
        )}

        {status._tag !== 'error' && (
          <div className="grid grid-cols-2 gap-2">
            {isAuthorizing ? (
              <Button variant="default" size="medium" disabled>
                Cancel
              </Button>
            ) : (
              <Button variant="default" size="medium" asChild>
                <Link to="/organizations">Cancel</Link>
              </Button>
            )}
            <Button
              variant="primary"
              size="medium"
              loading={isAuthorizing}
              disabled={!displayName}
              onClick={() => handleAuthorize()}
            >
              {PRIMARY_ACTION_LABEL[status._tag]}
            </Button>
          </div>
        )}
      </div>
    </CliLoginInterstitial>
  )
}
