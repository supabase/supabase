'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { Button } from 'ui'
import { HeaderBanner } from 'ui-patterns/Banners/HeaderBanner'

export default function HeaderBannerDemo() {
  const [state, setState] = useState<'initial' | 'dismissed' | 'restored'>('initial')
  const demo = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    // the initial render must not take focus from the page
    if (state !== 'initial') demo.current?.querySelector('button')?.focus()
  }, [state])

  return (
    <div ref={demo} className="w-full">
      {state !== 'dismissed' ? (
        <HeaderBanner
          variant="warning"
          title="You’re offline"
          description="Reconnect before you save your changes."
          onDismiss={() => setState('dismissed')}
        />
      ) : (
        <Button onClick={() => setState('restored')}>Show banner</Button>
      )}
    </div>
  )
}
