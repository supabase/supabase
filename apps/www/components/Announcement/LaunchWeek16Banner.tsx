'use client'

import { safeLocalStorage } from 'common'
import { X } from 'lucide-react'
import { Fragment, useEffect, useState } from 'react'
import { Button } from 'ui'

import { LaunchWeek16Stickers } from 'ui-patterns/Banners/LaunchWeek16Stickers'

const DISMISSAL_KEY = 'announcement_lw16'

export const LaunchWeek16Banner = () => {
  const [hidden, setHidden] = useState(true)

  useEffect(() => {
    setHidden(safeLocalStorage.getItem(DISMISSAL_KEY) === 'hidden')
  }, [])

  const handleClose = () => {
    safeLocalStorage.setItem(DISMISSAL_KEY, 'hidden')
    setHidden(true)
  }

  if (hidden) return null

  return (
    <div className="relative isolate grid min-h-14 grid-cols-[minmax(0,1fr)_2rem] items-center gap-x-2 overflow-hidden border-b border-muted bg-alternative px-4 py-3 text-sm text-foreground sm:grid-cols-[2rem_minmax(0,1fr)_2rem]">
      <LaunchWeek16Stickers
        className="-z-10"
        day={4}
        spots={[
          '-top-1 left-3 -rotate-12 max-sm:hidden',
          '-top-3 right-14 rotate-12 sm:top-1',
          'top-6 left-16 rotate-6 max-lg:hidden',
          'top-1 right-28 -rotate-12 max-lg:hidden',
        ]}
      />
      <div className="col-start-1 row-start-1 flex flex-col items-start justify-center gap-1.5 text-left sm:col-start-2 sm:flex-row sm:items-center sm:gap-3 sm:text-center">
        <p className="flex flex-wrap justify-start gap-x-1.5 leading-5 sm:justify-center">
          <span className="font-medium">Launch Week 16</span>
          <span className="text-foreground-light">/ Day 4</span>
        </p>
        <span
          aria-hidden="true"
          className="hidden size-0.75 shrink-0 bg-foreground-muted/50 sm:block"
        />
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          {[
            { title: 'Supabase CLI v3', href: '/blog/supabase-cli-v3-agentic-debugging' },
            { title: 'Connected Logs', href: '/blog/connected-logs-find-the-root-cause-faster' },
          ].map(({ title, href }, index) => (
            <Fragment key={href}>
              {index > 0 ? (
                <span aria-hidden="true" className="size-0.75 shrink-0 bg-foreground-muted/50" />
              ) : null}
              <a
                href={href}
                className="group inline-flex shrink-0 items-center gap-1 underline decoration-foreground/20 underline-offset-4 hover:decoration-foreground/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
              >
                {title}
                <svg
                  viewBox="0 0 10 10"
                  fill="none"
                  aria-hidden="true"
                  className="relative -top-0.5 size-2 shrink-0 transition-transform duration-160 ease-out group-hover:translate-x-px group-hover:-translate-y-px group-focus-visible:translate-x-px group-focus-visible:-translate-y-px motion-reduce:transition-none"
                >
                  <path
                    d="M2 8 8 2M3.5 2H8v4.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </Fragment>
          ))}
        </span>
      </div>
      <Button
        type="button"
        variant="text"
        size="tiny"
        icon={<X size={16} strokeWidth={1.5} />}
        aria-label="Dismiss announcement"
        onClick={handleClose}
        className="col-start-2 row-start-1 justify-self-end bg-alternative/50 px-1 text-foreground-lighter motion-safe:transition-colors motion-safe:duration-150 hover:bg-foreground/5 hover:text-foreground sm:col-start-3"
      />
    </div>
  )
}
