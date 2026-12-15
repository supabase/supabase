'use client'

import * as Sentry from '@sentry/nextjs'
import Link from 'next/link'
import { useEffect } from 'react'
import { Button } from 'ui'

import { reportGlobalCrashMetric } from '@/lib/frontend-metrics'

const ErrorPage = ({ error }) => {
  useEffect(() => {
    Sentry.captureException(error, { tags: { globalErrorBoundary: true } })
    reportGlobalCrashMetric(error)
  }, [error])

  return (
    <div className="h-[calc(100vh-var(--header-height))] w-full flex flex-col gap-8 p-8 items-center justify-center">
      <span className="text-center text-5xl text-foreground-lighter">
        Sorry, something went wrong
      </span>
      <div className="flex flex-row items-center gap-4">
        <Button asChild variant="secondary" className="w-fit p-4 text-lg">
          <Link href="/">Return to homepage</Link>
        </Button>
        <Button variant="secondary" className="w-fit p-4 text-lg" onClick={() => location.reload()}>
          Refresh page
        </Button>
      </div>
    </div>
  )
}

export default ErrorPage
