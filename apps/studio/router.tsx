import type { QueryClient } from '@tanstack/react-query'
import { createRouter } from '@tanstack/react-router'
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query'

import { routeTree } from './routeTree.gen'
import { initSentryTanStackClient } from './sentry.tanstack'
import { getQueryClient } from '@/data/query-client'
import { parseSearch, stringifySearch } from '@/lib/router-search-params'

export interface RouterContext {
  queryClient: QueryClient
}

function getContext(): RouterContext {
  return {
    queryClient: getQueryClient(),
  }
}

export function getRouter() {
  const context = getContext()

  const router = createRouter({
    routeTree,
    context,
    scrollRestoration: true,
    // `HashScrollController` owns hash scrolling (it also handles late-mounting targets)
    defaultHashScrollIntoView: false,
    defaultPreload: 'intent',
    // Next-style search params (plain strings, repeated keys → arrays)
    // instead of TanStack's JSON defaults, which coerce "2"→2/"true"→true
    // and JSON-quote strings on write. The whole app — including search-param
    // validators and readers — expects the Next semantics.
    parseSearch,
    stringifySearch,
    // Inlined via Vite's `define` at build time; stays undefined (= app at `/`)
    // unless NEXT_PUBLIC_BASE_PATH is set. Must agree with Vite `base`
    basepath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  })

  // Sentry init happens here — the earliest point with access to the router
  // instance, which the tracing integration needs.
  // No-op on the server and when no DSN is configured (see module).
  initSentryTanStackClient(router)

  setupRouterSsrQueryIntegration({ router, queryClient: context.queryClient })

  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }

  interface StaticDataRouteOption {
    // Root / app / project shells
    defaultLayoutHeaderTitle?: string
    hideMobileMenu?: boolean
    skipProjectLayout?: boolean

    // Account & org shells
    accountLayoutTitle?: string
    orgLayoutTitle?: string

    // Project section shells
    skipAdvisorsLayout?: boolean
    authLayoutTitle?: string
    skipAuthLayout?: boolean
    computeLayoutTitle?: string
    databaseLayoutTitle?: string
    skipDatabaseLayout?: boolean
    functionsLayoutTitle?: string
    skipFunctionsLayout?: boolean
    edgeFunctionDetailsTitle?: string
    logsLayoutTitle?: string
    skipLogsLayout?: boolean
    observabilityLayoutTitle?: string
    realtimeLayoutTitle?: string
    settingsLayoutTitle?: string
    skipSettingsLayout?: boolean
    storageLayoutTitle?: string
    skipStorageBucketsLayout?: boolean
    storageBucketsLayoutTitle?: string
    storageBucketsLayoutHideSubtitle?: boolean
  }
}
