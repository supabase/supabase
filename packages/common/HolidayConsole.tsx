'use client'

import { useEffect } from 'react'

import { logHolidayGreeting } from './holiday'

/**
 * Prints the seasonal console greeting on mount. Renders nothing.
 */
export const HolidayConsole = () => {
  useEffect(() => {
    logHolidayGreeting()
  }, [])

  return null
}
