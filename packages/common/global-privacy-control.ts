import { useEffect, useState } from 'react'

// Read after mount so the server and first client render agree on false.
export function useGlobalPrivacyControl(): boolean {
  const [isDetected, setIsDetected] = useState(false)

  useEffect(() => {
    setIsDetected('globalPrivacyControl' in navigator && navigator.globalPrivacyControl === true)
  }, [])

  return isDetected
}
