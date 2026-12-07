'use client'

import { useEffect, useState } from 'react'

const pad = (n: number) => String(n).padStart(2, '0')

const formatRemaining = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000))
  const days = Math.floor(total / 86400)
  const hours = Math.floor((total % 86400) / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const clock = `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`
  return days > 0 ? `${days}d ${clock}` : clock
}

export const LW16Countdown = ({ launchAt }: { launchAt: string }) => {
  const target = Date.parse(launchAt)
  // Starts empty so the server and first client render match; the clock fills in after mount.
  const [now, setNow] = useState<number | null>(null)

  useEffect(() => {
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  if (now === null) return <span className="tabular-nums">Launches in --h --m --s</span>
  if (now >= target) return <span>Launching now</span>
  return <span className="tabular-nums">Launches in {formatRemaining(target - now)}</span>
}
