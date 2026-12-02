import 'ui-patterns/ShimmeringLoader/index.css'
import '../styles/globals.css'
import '../styles/prism-okaidia.css'

import { GlobalProviders } from '~/features/app.providers'
import { IaNavRouteProvider } from '~/features/IaNav'
import { IA_NAV_CACHE_SCRIPT } from '~/features/IaNav/constants'
import { DOCS_CONTENT_CONTAINER_ID } from '~/features/ui/helpers.constants'
import { TopNavSkeleton } from '~/layouts/MainSkeleton'
import { BASE_PATH, IS_PRODUCTION } from '~/lib/constants'
import { getCustomContent } from '~/lib/custom-content/getCustomContent'
import {
  HolidayConsole,
  HOLIDAY_SOURCE_COMMENT_HTML,
  isHolidaySeason,
  TelemetryTagManager,
} from 'common'
import { SIGNED_IN_HINT_SCRIPT } from 'common/gotrue'
import { LLMS_TXT_DIRECTIVE_HTML } from 'common/markdown-affordance'
import { genFaviconData } from 'common/MetaFavicons/app-router'
import type { Metadata, Viewport } from 'next'
import { SkipToContent } from 'ui-patterns/SkipToContent'

import { PageviewMetric } from '@/features/telemetry/PageviewMetric.client'
import { inter, manrope } from '@/fonts'

const { metadataApplicationName, metadataTitle } = getCustomContent([
  'metadata:application_name',
  'metadata:title',
])

const FAVICON_ROUTE = process.env.NODE_ENV === 'development' ? '/favicon/local' : '/favicon'

const metadata: Metadata = {
  applicationName: metadataApplicationName,
  title: metadataTitle,
  description:
    'Supabase is the Postgres development platform providing all the backend features you need to build a product.',
  metadataBase: new URL('https://supabase.com'),
  icons: genFaviconData(BASE_PATH, FAVICON_ROUTE),
  manifest: `${BASE_PATH}${FAVICON_ROUTE}/manifest.json`,
  robots: {
    index: IS_PRODUCTION,
    follow: IS_PRODUCTION,
  },
  openGraph: {
    type: 'article',
    authors: 'Supabase',
    url: `${BASE_PATH}`,
    images: `${BASE_PATH}/img/supabase-og-image.png`,
    publishedTime: new Date().toISOString(),
    modifiedTime: new Date().toISOString(),
  },
  twitter: {
    card: 'summary_large_image',
    site: '@supabase',
    creator: '@supabase',
    images: `${BASE_PATH}/img/supabase-og-image.png`,
  },
}

const viewport: Viewport = {
  themeColor: '#1E1E1E',
}

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${inter.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: IA_NAV_CACHE_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: SIGNED_IN_HINT_SCRIPT }} />
      </head>
      <body>
        {/*
          An ASCII tree for anyone who opens View Source. Never rendered.
          On statically generated pages the date check runs at build time,
          so the comment appears in whatever build ships during the season.
        */}
        {isHolidaySeason() && (
          <div
            className="sr-only"
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: HOLIDAY_SOURCE_COMMENT_HTML }}
          />
        )}
        {/* for agents that fetch HTML and never try the markdown path */}
        <div
          className="sr-only"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: LLMS_TXT_DIRECTIVE_HTML }}
        />
        <SkipToContent href={`#${DOCS_CONTENT_CONTAINER_ID}`} />
        <TelemetryTagManager />
        <GlobalProviders>
          <HolidayConsole />
          <PageviewMetric />
          <IaNavRouteProvider>
            <TopNavSkeleton>{children}</TopNavSkeleton>
          </IaNavRouteProvider>
        </GlobalProviders>
      </body>
    </html>
  )
}

export { metadata, viewport }
export default RootLayout
