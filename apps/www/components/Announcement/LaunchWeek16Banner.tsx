'use client'

import { safeLocalStorage } from 'common'
import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from 'ui'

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
    <div className="relative flex items-center justify-center gap-3 border-b border-muted bg-alternative py-2 pl-4 pr-12 text-sm text-foreground sm:gap-5 md:gap-10">
      <p className="whitespace-nowrap font-mono uppercase tracking-widest">
        <span className="hidden sm:inline">Launch Week 16 / December 7–11</span>
        <span className="sm:hidden">LW 16 / Dec 7–11</span>
      </p>
      <Button variant="default" size="tiny" className="px-2 leading-none!" asChild>
        <a href="/launch-week">Claim your ticket</a>
      </Button>
      <Button
        type="button"
        variant="text"
        size="tiny"
        icon={<X size={16} strokeWidth={1.5} />}
        aria-label="Dismiss announcement"
        onClick={handleClose}
        className="absolute right-3 top-1/2 -translate-y-1/2 px-1 text-foreground-lighter hover:text-foreground sm:right-4"
      />
    </div>
  )
}
