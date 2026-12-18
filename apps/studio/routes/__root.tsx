/// <reference types="vite/client" />

import 'react-data-grid/lib/styles.css'
import '@/styles/code.css'
// Defines @font-face for the custom fonts; without it the browser falls back
// to system fonts.
import '@/styles/fonts.css'
import '@/styles/graphiql-base.css'
import '@/styles/grid.css'
import '@/styles/globals.css'
import '@/styles/markdown-preview.css'
import '@/styles/monaco.css'
import '@/styles/react-data-grid-logs.css'
import '@/styles/reactflow.css'
import '@/styles/storage.css'
import '@/styles/stripe.css'
import '@/styles/ui.css'
import 'ui-patterns/ShimmeringLoader/index.css'

import * as Sentry from '@sentry/react'
import { TanStackDevtools } from '@tanstack/react-devtools'
import type { QueryClient } from '@tanstack/react-query'
import { ReactQueryDevtoolsPanel } from '@tanstack/react-query-devtools'
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  redirect,
  Scripts,
  useHydrated,
  useLocation,
  type AnyRouter,
  type ErrorComponentProps,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import {
  FeatureFlagProvider,
  getFlags,
  TelemetryTagManager,
  ThemeProvider,
  useThemeSandbox,
} from 'common'
import { genFaviconLinks } from 'common/MetaFavicons/icons'
import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import duration from 'dayjs/plugin/duration'
import relativeTime from 'dayjs/plugin/relativeTime'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import { DevToolbar, DevToolbarProvider, DevToolbarTrigger, type ExtraTab } from 'dev-tools'
import { lazy, Suspense, useCallback, useEffect, type ComponentProps, type ReactNode } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { TooltipProvider } from 'ui'
import { TimestampInfoProvider } from 'ui-patterns/TimestampInfo'
import { z } from 'zod'

import { RecoveryReminderController } from '@/components/interfaces/Account/RecoveryReminderController'
import { AppearanceSettingsProvider } from '@/components/interfaces/App/AppearanceSettingsProvider'
import { StudioCommandMenu } from '@/components/interfaces/App/CommandMenu'
import { StudioCommandProvider as CommandProvider } from '@/components/interfaces/App/CommandMenu/StudioCommandProvider'
import { FeaturePreviewContextProvider } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { FeaturePreviewModal } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewModal'
import { HashScrollController } from '@/components/interfaces/App/HashScrollController'
import { IndirectTaxDeclarationModal } from '@/components/interfaces/App/IndirectTaxDeclarationModal'
import { MonacoThemeProvider } from '@/components/interfaces/App/MonacoThemeProvider'
import { NotFoundPage } from '@/components/interfaces/App/NotFoundPage'
import { RouteValidationWrapper } from '@/components/interfaces/App/RouteValidationWrapper'
import { ServerErrorPage } from '@/components/interfaces/App/ServerErrorPage'
import { ShellFallback } from '@/components/interfaces/App/ShellFallback'
import { StudioFrameworkProvider } from '@/components/interfaces/App/StudioFrameworkProvider'
import { StudioHotkeysProvider } from '@/components/interfaces/App/StudioHotkeysProvider'
import { MainScrollContainerProvider } from '@/components/layouts/MainScrollContainerContext'
import { SIDEBAR_KEY_VALUES } from '@/components/layouts/ProjectLayout/LayoutSidebar/LayoutSidebarProvider'
import { BannerStackProvider } from '@/components/ui/BannerStack/BannerStackProvider'
import {
  errorBoundaryHandler,
  reportGlobalCrashMetric,
} from '@/components/ui/ErrorBoundary/globalErrorBoundaryHandler'
import { GlobalErrorBoundaryState } from '@/components/ui/ErrorBoundary/GlobalErrorBoundaryState'
import { useChunkLoadReload } from '@/components/ui/ErrorBoundary/useChunkLoadReload'
import { GlobalShortcuts } from '@/components/ui/GlobalShortcuts/GlobalShortcuts'
import { ShortcutCommands } from '@/components/ui/GlobalShortcuts/ShortcutCommands'
import { useCustomContent } from '@/hooks/custom-content/useCustomContent'
import { useOptionalProjectRef } from '@/hooks/misc/routeParams'
import { usePageviewMetric } from '@/hooks/misc/usePageviewMetric'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useSelectedOrganizationCreatedAtQuery } from '@/hooks/misc/useSelectedOrganizationCreatedAt'
import { AuthProvider } from '@/lib/auth'
import { isChunkLoadError } from '@/lib/chunk-load-error'
import { getCLIFaviconRoute } from '@/lib/cli-favicon'
import { toUnixSecondsString } from '@/lib/configcat-attributes'
import { configureMonacoLoader } from '@/lib/configure-monaco-loader'
import { API_URL, BASE_PATH, IS_PLATFORM, useDefaultProvider } from '@/lib/constants'
import { TimezoneProvider, useTimezone } from '@/lib/datetime'
import { splitInternalUrl } from '@/lib/internal-url'
// Custom adapter instead of `nuqs/adapters/tanstack-router` — the stock one
// injects a trailing slash before the query on every nuqs write (see module).
import { NuqsAdapter } from '@/lib/nuqs-tanstack-adapter'
import { isPrerenderedRoute } from '@/lib/prerendered-routes'
import { ProfileProvider } from '@/lib/profile'
import { searchBoolean, searchEnum, searchString } from '@/lib/search-params'
import { Telemetry } from '@/lib/telemetry'
import { MutationTelemetry } from '@/lib/telemetry/mutation-telemetry'
import { ToastErrorTracker } from '@/lib/toast-errors'
import { Toaster } from '@/lib/toaster'
import { matchRedirect } from '@/redirects.shared'
import { AiAssistantStateContextProvider } from '@/state/ai-assistant-state'

dayjs.extend(customParseFormat)
dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.extend(relativeTime)
dayjs.extend(duration)

interface RouterContext {
  queryClient: QueryClient
}

const FeatureFlagProviderWithOrgContext = ({
  children,
  ...props
}: ComponentProps<typeof FeatureFlagProvider>) => {
  const { data: selectedOrganization } = useSelectedOrganizationQuery({ enabled: IS_PLATFORM })
  const { data: organizationCreatedAt } = useSelectedOrganizationCreatedAtQuery()
  const projectRef = useOptionalProjectRef()
  const cloudProvider = useDefaultProvider()

  const getConfigCatFlags = useCallback(
    (userEmail?: string) => {
      const customAttributes: Record<string, string> = {}
      if (cloudProvider) customAttributes.cloud_provider = cloudProvider
      if (selectedOrganization?.plan?.id) customAttributes.plan = selectedOrganization.plan.id
      if (selectedOrganization?.slug) customAttributes.organization_slug = selectedOrganization.slug
      const createdAtUnixSeconds = toUnixSecondsString(organizationCreatedAt)
      if (createdAtUnixSeconds) customAttributes.organization_created_at = createdAtUnixSeconds
      return getFlags(userEmail, customAttributes)
    },
    [
      cloudProvider,
      selectedOrganization?.plan?.id,
      selectedOrganization?.slug,
      organizationCreatedAt,
    ]
  )

  return (
    <FeatureFlagProvider
      {...props}
      getConfigCatFlags={getConfigCatFlags}
      organizationSlug={selectedOrganization?.slug ?? undefined}
      projectRef={projectRef}
    >
      {children}
    </FeatureFlagProvider>
  )
}

// Bridges the user's stored timezone preference into TimestampInfoProvider so
// dayjs.tz.setDefault runs app-wide (see @/lib/datetime).
const TimestampInfoTimezoneBridge = ({ children }: { children: ReactNode }) => {
  const { timezone } = useTimezone()
  return <TimestampInfoProvider timezone={timezone}>{children}</TimestampInfoProvider>
}

const IS_NON_PROD_ENV =
  process.env.NEXT_PUBLIC_ENVIRONMENT === 'local' ||
  process.env.NEXT_PUBLIC_ENVIRONMENT === 'staging'

// Mirrors the `MAINTENANCE_MODE` read in `vercel.ts`.
// The var is unprefixed, so vite.config.ts inlines it explicitly (see the
// define there) rather than it arriving via the NEXT_PUBLIC_ sweep — that
// keeps the toggle a single build-time env var across all three runtimes.
const IS_MAINTENANCE_MODE = process.env.MAINTENANCE_MODE === 'true'

// Keep dev-only components out of the production bundle.
const IS_DEV_TOOLBAR_ENABLED = IS_NON_PROD_ENV

const ResourceWarningsTab = IS_DEV_TOOLBAR_ENABLED
  ? lazy(() =>
      import('@/components/ui/DevToolbar/ResourceWarningsTab').then((m) => ({
        default: m.ResourceWarningsTab,
      }))
    )
  : () => null

const ProjectStatusTab = IS_DEV_TOOLBAR_ENABLED
  ? lazy(() =>
      import('@/components/ui/DevToolbar/ProjectStatusTab').then((m) => ({
        default: m.ProjectStatusTab,
      }))
    )
  : () => null

const MetricsTab = IS_DEV_TOOLBAR_ENABLED
  ? lazy(() =>
      import('@/components/ui/DevToolbar/MetricsTab').then((m) => ({ default: m.MetricsTab }))
    )
  : () => null

const devToolbarExtraTabs: ExtraTab[] = IS_DEV_TOOLBAR_ENABLED
  ? [
      {
        id: 'metrics',
        label: 'Metrics',
        content: (
          <Suspense fallback={null}>
            <MetricsTab />
          </Suspense>
        ),
      },
      {
        id: 'warnings',
        label: 'Warnings',
        content: (
          <Suspense fallback={null}>
            <ResourceWarningsTab />
          </Suspense>
        ),
      },
      {
        id: 'project-status',
        label: 'Project Status',
        content: (
          <Suspense fallback={null}>
            <ProjectStatusTab />
          </Suspense>
        ),
      },
    ]
  : []

configureMonacoLoader()

// Build-time branding; CLI mode is resolved at runtime by the root loader.
let FAVICON_ROUTE = '/favicon'
if (IS_PLATFORM && process.env.NEXT_PUBLIC_ENVIRONMENT !== 'prod')
  FAVICON_ROUTE = '/favicon/staging'
if (process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_ENVIRONMENT === 'local') {
  FAVICON_ROUTE = '/favicon/local'
}
const THEME_COLOR = '1E1E1E'
const APPLICATION_NAME = 'Supabase Studio'

function buildRootHead(faviconRoute = FAVICON_ROUTE) {
  const meta: Array<Record<string, string>> = [
    { charSet: 'utf-8' },
    { name: 'viewport', content: 'initial-scale=1.0, width=device-width' },
    { property: 'og:image', content: `${BASE_PATH}/img/supabase-og.png` },
    { name: 'googlebot', content: 'notranslate' },
    { name: 'application-name', content: APPLICATION_NAME },
    { name: 'theme-color', content: `#${THEME_COLOR}` },
    { title: 'Supabase' },
  ]

  const links: Array<Record<string, string>> = [
    ...genFaviconLinks(BASE_PATH, faviconRoute),
    { rel: 'manifest', href: `${BASE_PATH}${faviconRoute}/manifest.json` },
  ]

  if (IS_PLATFORM) {
    links.unshift({
      rel: 'preconnect',
      href: new URL(API_URL).origin,
      crossOrigin: 'use-credentials',
    })
  }

  return { meta, links }
}

function DynamicTitle() {
  const { appTitle } = useCustomContent(['app:title'])
  if (!appTitle) return null

  return <title>{appTitle}</title>
}

function NotFound() {
  return <NotFoundPage />
}

function ErrorBoundaryRoute({ error }: ErrorComponentProps) {
  // Mirrors `errorBoundaryHandler` above (used by the in-tree
  // `react-error-boundary`) — TanStack's `errorComponent` covers
  // errors thrown during route load/render before the in-tree
  // boundary mounts, so we report from both layers.
  const { isReloading } = useChunkLoadReload(error)

  useEffect(() => {
    if (isReloading) return

    Sentry.withScope((scope) => {
      scope.setTag('routerErrorComponent', true)
      if (isChunkLoadError(error)) scope.setTag('chunkLoadError', true)
      const eventId = Sentry.captureException(error)
      if (eventId && error && typeof error === 'object') {
        Object.assign(error, { sentryId: eventId })
      }
    })
    reportGlobalCrashMetric(error)
    console.error(error instanceof Error ? error.stack : error)
  }, [error, isReloading])

  if (isReloading) return null
  return <ServerErrorPage />
}

const rootSearchSchema = z.object({
  sidebar: searchEnum(SIDEBAR_KEY_VALUES),
  featurePreviewModal: searchString(),
  submit_indirect_tax_declaration: searchBoolean(),
  orgSlug: searchString(),
  organizationSlug: searchString(),
  source: searchString(),
})

type RootSearchOutput = z.output<typeof rootSearchSchema>
type RootSearchInput = z.input<typeof rootSearchSchema>

// TODO(FE-3191): Replace with `rootSearchSchema` in PR 11 once all routes declare `validateSearch`.
// Widens only `_input` (not `_output`) so unmigrated PR 4–10 `<Link search>` targets compile
// while `useSearch({ strict: false })` preserves narrowed output types.
const rootSearchValidator = rootSearchSchema as unknown as z.ZodType<
  RootSearchOutput,
  z.ZodTypeDef,
  RootSearchInput & Record<string, unknown>
>

export const Route = createRootRouteWithContext<RouterContext>()({
  validateSearch: rootSearchValidator,
  // Mirrors the redirect rules in `vercel.ts`. Vercel's
  // edge layer already handles these for the platform deploy; this is the
  // self-hosted (Node-server) fallback and the client-side safety net.
  beforeLoad: ({ location }) => {
    const match = matchRedirect({
      pathname: location.pathname,
      search: location.search as Record<string, string | string[] | undefined>,
      isPlatform: IS_PLATFORM,
      maintenanceMode: IS_MAINTENANCE_MODE,
      hash: location.hash,
    })
    if (!match) return undefined
    // `to`/`search`/`hash`, never `href`: the router treats `href` as an
    // opaque (external) target, and preloading a Link whose beforeLoad
    // throws `redirect({ href })` recurses forever — the preload retry
    // rebuilds the origin location and re-runs this beforeLoad
    // (https://github.com/TanStack/router/issues/7141). `to` is also
    // basepath-relative, so no manual BASE_PATH prefix. The explicit
    // `search`/`hash` fallbacks clear the incoming values rather than
    // inherit them — `preserveQueryAndHash` already merged what carries over.
    const { to, search, hash } = splitInternalUrl(match.destination)
    throw redirect<AnyRouter, string>({
      to,
      search: search ?? {},
      hash: hash ?? '',
      statusCode: match.permanent ? 308 : 307,
    })
  },
  loader: async (): Promise<string> => {
    if (IS_PLATFORM || FAVICON_ROUTE !== '/favicon') return FAVICON_ROUTE
    try {
      return await getCLIFaviconRoute()
    } catch {
      return FAVICON_ROUTE
    }
  },
  head: ({ loaderData }) => buildRootHead(loaderData),
  component: RootComponent,
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
  errorComponent: ErrorBoundaryRoute,
})

function RootComponent() {
  const location = useLocation()
  const isHydrated = useHydrated()
  useThemeSandbox()
  usePageviewMetric()
  // Until hydration, match the served HTML: a prerendered page, or the SPA shell's fallback.
  const canRenderPage = isHydrated || (IS_PLATFORM && isPrerenderedRoute(location.pathname))

  return (
    <ErrorBoundary FallbackComponent={GlobalErrorBoundaryState} onError={errorBoundaryHandler}>
      <StudioFrameworkProvider>
        <NuqsAdapter>
          <AuthProvider>
            <FeatureFlagProviderWithOrgContext API_URL={API_URL} enabled={IS_PLATFORM}>
              <ProfileProvider>
                <TimezoneProvider>
                  <TimestampInfoTimezoneBridge>
                    <DynamicTitle />
                    <TooltipProvider>
                      <RouteValidationWrapper>
                        <ThemeProvider>
                          <DevToolbarProvider apiUrl={API_URL}>
                            <AiAssistantStateContextProvider>
                              <StudioHotkeysProvider>
                                <CommandProvider>
                                  <BannerStackProvider>
                                    <FeaturePreviewContextProvider>
                                      <MainScrollContainerProvider>
                                        <HashScrollController />
                                        <RecoveryReminderController href={location.href}>
                                          {canRenderPage ? <Outlet /> : <ShellFallback />}
                                        </RecoveryReminderController>
                                      </MainScrollContainerProvider>
                                      <GlobalShortcuts />
                                      <ShortcutCommands />
                                      <StudioCommandMenu />
                                      <FeaturePreviewModal />
                                      <IndirectTaxDeclarationModal />
                                    </FeaturePreviewContextProvider>
                                  </BannerStackProvider>
                                  <Toaster />
                                  <ToastErrorTracker />
                                  <MutationTelemetry />
                                  <MonacoThemeProvider />
                                  <AppearanceSettingsProvider />
                                </CommandProvider>
                              </StudioHotkeysProvider>
                            </AiAssistantStateContextProvider>
                            <DevToolbar extraTabs={devToolbarExtraTabs} />
                            <DevToolbarTrigger />
                          </DevToolbarProvider>
                        </ThemeProvider>
                      </RouteValidationWrapper>
                    </TooltipProvider>
                    <Telemetry />
                  </TimestampInfoTimezoneBridge>
                </TimezoneProvider>
              </ProfileProvider>
            </FeatureFlagProviderWithOrgContext>
          </AuthProvider>
        </NuqsAdapter>
      </StudioFrameworkProvider>
      <TelemetryTagManager />
    </ErrorBoundary>
  )
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  const isTestEnv = process.env.NEXT_PUBLIC_NODE_ENV === 'test'

  return (
    // suppressHydrationWarning is for next-themes: it writes data-theme and
    // color-scheme onto <html> from localStorage pre-hydration, which the
    // prerendered shell can't know. Scoped to this element only.
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        {!isTestEnv && (
          <TanStackDevtools
            // Hidden unless the page is loaded with ?tanstack-devtools in the URL.
            config={{ position: 'bottom-right', requireUrlFlag: true }}
            plugins={[
              {
                name: 'TanStack Router',
                render: <TanStackRouterDevtoolsPanel />,
              },
              {
                name: 'TanStack Query',
                render: <ReactQueryDevtoolsPanel />,
              },
            ]}
          />
        )}
        <Scripts />
      </body>
    </html>
  )
}
