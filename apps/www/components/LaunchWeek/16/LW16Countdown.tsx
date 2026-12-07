'use client'

import { useEffect, useState } from 'react'
import Countdown, { zeroPad, type CountdownRenderProps } from 'react-countdown'

// Same timer library as ui-patterns/Banners/Countdown, but drawn as plain text to fit a footer row
// instead of that component's boxed clock.
const renderer = ({ days, hours, minutes, seconds, completed }: CountdownRenderProps) => {
  // Covers the gap between launch time and someone setting `shipped` for the day.
  if (completed) return <span>Launching now</span>

  const clock = `${zeroPad(hours)}h ${zeroPad(minutes)}m ${zeroPad(seconds)}s`
  return <span className="tabular-nums">Launches in {days > 0 ? `${days}d ${clock}` : clock}</span>
}

export const LW16Countdown = ({ launchAt }: { launchAt: string }) => {
  // The server and the browser render at different moments, so the seconds would never match.
  // Show a placeholder until the page is running in the browser, then start the clock.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  if (!mounted) return <span className="tabular-nums">Launches in --h --m --s</span>
  return <Countdown date={launchAt} renderer={renderer} />
}
