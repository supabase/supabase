'use client'

import { safeLocalStorage } from 'common'
import { ArrowUpRight, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from 'ui'

import { LaunchWeek16DotField } from 'ui-patterns/Banners/LaunchWeek16DotField'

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
      <LaunchWeek16DotField className="-z-10 [mask-image:linear-gradient(to_right,transparent_40%,black)] sm:[mask-image:linear-gradient(to_right,black,transparent_30%,transparent_70%,black)] 2xl:[mask-image:linear-gradient(to_right,black,transparent_calc(50%_-_22rem),transparent_calc(50%_+_22rem),black)]" />
      <div className="col-start-1 row-start-1 flex flex-col items-start justify-center gap-1.5 text-left sm:col-start-2 sm:flex-row sm:items-center sm:gap-3 sm:text-center">
        <p className="flex flex-wrap justify-start gap-x-1.5 leading-5 sm:justify-center">
          <span className="font-medium">Launch Week 16</span>
          <span className="text-foreground-light">/ December 7–11</span>
        </p>
        <span
          aria-hidden="true"
          className="hidden size-1 rounded-full bg-foreground-lighter sm:block"
        />
        <a
          href="/launch-week"
          className="group inline-flex shrink-0 items-center gap-1 underline decoration-foreground/20 underline-offset-4 hover:decoration-foreground/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
        >
          Claim your ticket
          <ArrowUpRight
            aria-hidden="true"
            size={16}
            strokeWidth={1.5}
            className="motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:-translate-y-px motion-safe:group-hover:translate-x-px"
          />
        </a>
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
