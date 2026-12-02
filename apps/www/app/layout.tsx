import '@code-hike/mdx/styles.css'
import 'config/code-hike.css'
import '../styles/globals.css'
import '../pages/launch-week/launchWeek.css'

import { inter, manrope, sourceCodePro } from '~/lib/fonts'
import { SIGNED_IN_HINT_SCRIPT } from 'common/gotrue'
import { HolidayConsole, HOLIDAY_SOURCE_COMMENT_HTML, isHolidaySeason } from 'common'
import { genFaviconData } from 'common/MetaFavicons/app-router'
import type { Metadata, Viewport } from 'next'

import Providers from './providers'
import { PageviewMetric } from '@/components/PageviewMetric'
import { APP_NAME, DEFAULT_META_DESCRIPTION } from '@/lib/constants'

const site_title = `${APP_NAME} | The Postgres Development Platform`

const FAVICON_ROUTE = process.env.NODE_ENV === 'development' ? '/favicon/local' : '/favicon'

export const metadata: Metadata = {
  title: site_title,
  description: DEFAULT_META_DESCRIPTION,
  openGraph: {
    type: 'website',
    url: 'https://supabase.com/',
    siteName: 'Supabase',
    images: [
      {
        url: 'https://supabase.com/images/og/supabase-og.png',
        width: 800,
        height: 600,
        alt: 'Supabase Og Image',
      },
    ],
  },
  twitter: {
    creator: '@supabase',
    site: '@supabase',
    card: 'summary_large_image',
  },
  // www serves from the site root (`basePath: ''` in next.config.mjs)
  icons: genFaviconData('', FAVICON_ROUTE),
  manifest: `${FAVICON_ROUTE}/manifest.json`,
}

export const viewport: Viewport = {
  initialScale: 1,
  width: 'device-width',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${manrope.variable} ${inter.variable} ${sourceCodePro.variable}`}
    >
      <head>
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
        <Providers>
          <HolidayConsole />
          <PageviewMetric />
          {children}
        </Providers>
      </body>
    </html>
  )
}
