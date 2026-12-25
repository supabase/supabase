import '@code-hike/mdx/styles.css'
import 'config/code-hike.css'
import '../styles/globals.css'
import './launch-week/launchWeek.css'

import { inter, manrope, sourceCodePro } from '~/lib/fonts'
import {
  AuthProvider,
  FeatureFlagProvider,
  IS_PLATFORM,
  PageTelemetry,
  TelemetryTagManager,
  ThemeProvider,
  useThemeSandbox,
} from 'common'
import { DevToolbar, DevToolbarProvider } from 'dev-tools'
import { DefaultSeo } from 'next-seo'
import type { AppProps } from 'next/app'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { TooltipProvider } from 'ui'
import { CommandProvider } from 'ui-patterns/CommandMenu'
import { useConsentToast } from 'ui-patterns/consent'

import useDarkLaunchWeeks from '../hooks/useDarkLaunchWeeks'
import { usePageviewMetric } from '../hooks/usePageviewMetric'
import { useWwwCommandMenuTelemetry } from '../hooks/useWwwCommandMenuTelemetry'
import { MD_PAGES } from '@/app/api-v2/md/content.generated'
import { Toaster } from '@/app/toaster'
import { WwwCommandMenu } from '@/components/CommandMenu'
import {
  DEFAULT_FAVICON_THEME_COLOR,
  MetaFaviconsPagesRouter,
} from '@/components/MetaFaviconsPagesRouter'
import { WwwPagesFrameworkProvider } from '@/components/WwwPagesFrameworkProvider'
import { getPagesCanonicalHref, normalizePagesPath } from '@/lib/canonical'
import { API_URL, APP_NAME, DEFAULT_META_DESCRIPTION } from '@/lib/constants'

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter()
  const projectRef =
    router.pathname === '/opt-out/[ref]' &&
    typeof router.query.ref === 'string' &&
    /^[a-zA-Z]{20}$/.test(router.query.ref)
      ? router.query.ref
      : undefined
  const { hasAcceptedConsent } = useConsentToast()
  const { onTelemetry } = useWwwCommandMenuTelemetry()

  useThemeSandbox()
  usePageviewMetric()

  const site_title = `${APP_NAME} | The Postgres Development Platform.`
  const { basePath } = useRouter()

  const isDarkLaunchWeek = useDarkLaunchWeeks()
  const forceDarkMode = isDarkLaunchWeek

  const applicationName = 'Supabase'
  const faviconRoute = process.env.NODE_ENV === 'development' ? '/favicon/local' : '/favicon'
  const themeColor = DEFAULT_FAVICON_THEME_COLOR

  // Advertise the .md version for AI agents on pages that have one.
  const cleanPath = normalizePagesPath(router.asPath ?? '/') || '/'
  const mdSlug = cleanPath === '/' ? 'index' : cleanPath.slice(1)
  const mdAlternateHref = MD_PAGES.has(mdSlug)
    ? cleanPath === '/'
      ? '/index.md'
      : `${cleanPath}.md`
    : null

  // Canonical for every pages-router route. Pages that set their own canonical
  // via NextSeo override this default. Unresolved dynamic routes (e.g. `/[ref]`
  // on a page without getStaticProps) are skipped rather than emitted literally.
  const canonicalHref = getPagesCanonicalHref(router.asPath ?? '/')

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        {mdAlternateHref && <link rel="alternate" type="text/markdown" href={mdAlternateHref} />}
      </Head>
      <MetaFaviconsPagesRouter
        applicationName={applicationName}
        route={faviconRoute}
        themeColor={themeColor}
        includeManifest
        includeRssXmlFeed
      />
      <DefaultSeo
        title={site_title}
        description={DEFAULT_META_DESCRIPTION}
        canonical={canonicalHref}
        openGraph={{
          type: 'website',
          url: 'https://supabase.com/',
          site_name: 'Supabase',
          images: [
            {
              url: `https://supabase.com${basePath}/images/og/supabase-og.png`,
              width: 800,
              height: 600,
              alt: 'Supabase Og Image',
            },
          ],
        }}
        twitter={{
          handle: '@supabase',
          site: '@supabase',
          cardType: 'summary_large_image',
        }}
      />

      <div className={`${manrope.variable} ${inter.variable} ${sourceCodePro.variable} font-sans`}>
        <WwwPagesFrameworkProvider>
          <AuthProvider>
            {/* [TODO] I think we need to deconflict with the providers in layout.tsx? */}
            <FeatureFlagProvider API_URL={API_URL} enabled={{ cc: true, ph: false }}>
              <DevToolbarProvider apiUrl={API_URL}>
                <ThemeProvider forcedTheme={forceDarkMode ? 'dark' : undefined}>
                  <TooltipProvider delayDuration={0}>
                    <CommandProvider app="www" onTelemetry={onTelemetry}>
                      <Toaster />
                      <Component {...pageProps} />
                      <WwwCommandMenu />
                      <PageTelemetry
                        API_URL={API_URL}
                        platform="www"
                        projectRef={projectRef}
                        hasAcceptedConsent={hasAcceptedConsent}
                        enabled={IS_PLATFORM}
                      />
                      <DevToolbar />
                    </CommandProvider>
                  </TooltipProvider>
                </ThemeProvider>
              </DevToolbarProvider>
            </FeatureFlagProvider>
          </AuthProvider>
        </WwwPagesFrameworkProvider>
        <TelemetryTagManager />
      </div>
    </>
  )
}
