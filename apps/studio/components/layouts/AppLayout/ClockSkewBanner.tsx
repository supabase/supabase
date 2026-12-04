import { useEffect, useState } from 'react'

import { InboxNotice } from '@/components/interfaces/Inbox/InboxNotice'
import { InlineLink } from '@/components/ui/InlineLink'
import { useClockSkewQuery } from '@/data/misc/clock-skew-query'
import { DOCS_URL } from '@/lib/constants'

export const ClockSkewBanner = () => {
  const [isClockSkewed, setIsClockSkewed] = useState(false)

  const { data } = useClockSkewQuery()
  useEffect(() => setIsClockSkewed(!!data), [data])

  if (!isClockSkewed) return null

  return (
    <InboxNotice
      id="clock-skew"
      variant="warning"
      title="Your computer’s clock appears to be inaccurate"
      description={
        <>
          This can cause issues with certain features.{' '}
          <InlineLink
            href={`${DOCS_URL}/guides/troubleshooting/jwt-expired-error-in-supabase-dashboard-F06k3x`}
          >
            Learn more
          </InlineLink>
        </>
      }
    />
  )
}
