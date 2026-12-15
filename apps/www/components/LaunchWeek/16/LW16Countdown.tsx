'use client'

import { useMountEffect } from 'common/hooks/useMountEffect'
import { useState } from 'react'
import Countdown, { zeroPad, type CountdownRenderProps } from 'react-countdown'

const renderer = ({ days, hours, minutes, seconds, completed }: CountdownRenderProps) => {
  // the clock can end before someone sets shipped for the day
  if (completed) return <span>Launching now</span>

  const clock = `${zeroPad(hours)}h ${zeroPad(minutes)}m ${zeroPad(seconds)}s`
  return <span className="tabular-nums">Launches in {days > 0 ? `${days}d ${clock}` : clock}</span>
}

export const LW16Countdown = ({ launchAt }: { launchAt: string }) => {
  // the server and the browser render at different times, so the clock starts after mount
  const [mounted, setMounted] = useState(false)
  useMountEffect(() => setMounted(true))

  if (!mounted) return <span className="tabular-nums">Launches in --h --m --s</span>
  return <Countdown date={launchAt} renderer={renderer} />
}
