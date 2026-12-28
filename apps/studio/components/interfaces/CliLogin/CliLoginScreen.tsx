import { Link } from '@tanstack/react-router'
import { useUser } from 'common'
import { TerminalIcon } from 'lucide-react'
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import { Button, Card, CardContent } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import {
  InterstitialAccountRow,
  InterstitialLayout,
  LogoBox,
  LogoPair,
  SupabaseLogo,
} from '@/components/layouts/InterstitialLayout'
import CopyButton from '@/components/ui/CopyButton'
import { InlineLink } from '@/components/ui/InlineLink'
import { createCliLoginSession } from '@/data/cli/login'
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

type CliLoginStatus =
  | { _tag: 'loading' }
  | { _tag: 'ready'; deviceCode: string }
  | { _tag: 'missing-params'; missingParameters: string[] }
  | { _tag: 'error'; message?: string }

export const CliLoginScreen = ({
  isLoggedIn,
  sessionId,
  publicKey,
  tokenName,
  deviceCode,
  navigate: navigateProp,
}: {
  isLoggedIn: boolean
  sessionId?: string
  publicKey?: string
  tokenName?: string
  deviceCode?: string
  navigate: (destination: string) => void
}) => {
  const { profile } = useProfile()
  const user = useUser()
  const track = useTrack()
  const [status, setStatus] = useState<CliLoginStatus>({ _tag: 'loading' })
  const startedForSessionIdRef = useRef<string | undefined>(undefined)
  // Keep navigate out of the effect deps so changing the prop never re-triggers it.
  const navigate = useEffectEvent(navigateProp)
  const displayName = profile?.primary_email ?? profile?.username

  const getAccountProperties = () => {
    const isNewAccount = isRecentlyCreated(user?.created_at)
    return isNewAccount === undefined ? {} : { isNewAccount }
  }
  const trackSessionCreated = useEffectEvent((createdSessionId: string | undefined) =>
    track('cli_login_session_created', {
      ...getAccountProperties(),
      ...getLoginSessionProperties(createdSessionId),
    })
  )
  // The code view's URL has no session_id, so read the session this screen created.
  const trackCodeCopied = (copyMethod: 'button' | 'selection') =>
    track('cli_login_code_copied', {
      copyMethod,
      ...getAccountProperties(),
      ...getLoginSessionProperties(startedForSessionIdRef.current),
    })

  useEffect(() => {
    if (!isLoggedIn) return
    if (deviceCode) {
      setStatus({ _tag: 'ready', deviceCode })
      return
    }

    const missingParameters = [
      !sessionId ? 'session_id' : undefined,
      !publicKey ? 'public_key' : undefined,
    ].filter(Boolean) as string[]

    if (missingParameters.length > 0) {
      setStatus({ _tag: 'missing-params', missingParameters })
      return
    }

    // Guard against re-render loops triggered by unstable deps (e.g. a new
    // `navigate` reference on each parent render) firing the POST more than
    // once per session_id. Without this, the dashboard creates several
    // identical access tokens before navigating to the device_code view.
    if (startedForSessionIdRef.current === sessionId) return
    startedForSessionIdRef.current = sessionId

    setStatus({ _tag: 'loading' })

    async function createSession() {
      try {
        const { nonce } = await createCliLoginSession(sessionId!, publicKey!, tokenName)

        // Ignore the response only if a different session has since started.
        if (startedForSessionIdRef.current !== sessionId) return

        if (nonce) {
          trackSessionCreated(sessionId)
          navigate(`/cli/login?device_code=${nonce.substring(0, 8)}`)
        } else {
          setStatus({ _tag: 'error', message: 'The CLI sign-in session did not return a code.' })
        }
      } catch (error: unknown) {
        if (startedForSessionIdRef.current !== sessionId) return
        setStatus({ _tag: 'error', message: getErrorMessage(error) })
      }
    }

    createSession()
  }, [deviceCode, isLoggedIn, publicKey, sessionId, tokenName])

  if (status._tag === 'loading') {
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

  if (status._tag === 'error') {
    return (
      <CliLoginInterstitial
        title="Unable to create CLI sign-in"
        description="Retry the sign-in command from Supabase CLI"
      >
        <div className="flex flex-col gap-3">
          <Admonition
            type="warning"
            description={
              <>
                Supabase could not create the CLI sign-in session.
                {status.message && (
                  <span className="mt-1 block text-foreground-lighter">
                    Error: {status.message}
                  </span>
                )}
              </>
            }
          />
          <Button block asChild>
            <Link to="/organizations">Back to dashboard</Link>
          </Button>
        </div>
      </CliLoginInterstitial>
    )
  }

  return (
    <CliLoginInterstitial
      title="Authorize Supabase CLI"
      description="Enter this verification code in Supabase CLI to finish signing in"
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col items-center gap-3">
          <div
            aria-label={`Verification code ${status.deviceCode}`}
            className="flex w-full select-text items-center font-sans text-xl text-foreground"
            onCopy={(event) => {
              event.preventDefault()
              event.clipboardData.setData('text/plain', status.deviceCode)
              trackCodeCopied('selection')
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
            onCopied={() => trackCodeCopied('button')}
            variant="primary"
            size="tiny"
            className="w-full"
          />
        </div>

        <InterstitialAccountRow displayName={displayName} />

        <p className="text-center text-xs text-foreground-lighter text-balance">
          After authorizing, you can close this tab or manage tokens like this one in{' '}
          <InlineLink href="/account/tokens">Access Tokens</InlineLink>.
        </p>
      </div>
    </CliLoginInterstitial>
  )
}
