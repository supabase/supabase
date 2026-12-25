'use client'

import { MobileTocSlotPortal } from '~/layouts/MobileHeaderSlots'
import { useEffect, useState, type PropsWithChildren } from 'react'
import { AnchorProvider, TocMenu } from 'ui-patterns/Toc'
import type { TOCItemType } from 'ui-patterns/Toc/server/get-toc'

import { TocAnchorsContext, useSubscribeTocRerender, useTocAnchors } from './GuidesMdx.state'

interface TocAnchorsProviderProps extends PropsWithChildren {
  // headings known on the server, so the first render already has them
  initialToc?: TOCItemType[]
}

const isSameToc = (a: TOCItemType[], b: TOCItemType[]) =>
  a.length === b.length &&
  a.every((item, index) => {
    const other = b[index]
    return item.title === other.title && item.url === other.url && item.depth === other.depth
  })

const TocAnchorsProvider = ({ children, initialToc = [] }: TocAnchorsProviderProps) => {
  const [toc, setToc] = useState<TOCItemType[]>(initialToc)
  useSubscribeTocRerender()

  useEffect(() => {
    /**
     * Because we're directly querying the DOM, needs the setTimeout so the DOM
     * update will happen first.
     */
    const timeoutHandle = setTimeout(() => {
      const headings = Array.from(
        document.querySelector('#sb-docs-guide-main-article')?.querySelectorAll('h2, h3') ?? []
      )

      const newToc = headings
        // inactive tab panels stay mounted (hidden), so their headings aren't navigable
        .filter(
          (heading) => heading.id && !heading.closest('[role="tabpanel"][data-state="inactive"]')
        )
        .map((heading) => ({
          title: heading.textContent?.trim() || '',
          url: `#${heading.id}`,
          depth: heading.tagName === 'H2' ? 2 : 3,
        }))
        .filter((item) => !!item.title)
      // the server list is usually right, so keep it and skip a render when nothing differs
      setToc((current) => (isSameToc(current, newToc) ? current : newToc))
    })

    return () => clearTimeout(timeoutHandle)
    /**
     * window.location.href needed to recalculate toc when page changes,
     * `useSubscribeTocRerender` above will trigger the rerender
     */
    // oxlint-disable-next-line react/exhaustive-deps
  }, [typeof window !== 'undefined' && window.location.href])

  return (
    <TocAnchorsContext.Provider value={{ toc }}>
      <AnchorProvider toc={toc} single={false}>
        {children}
      </AnchorProvider>
    </TocAnchorsContext.Provider>
  )
}

// the guide template is a server component, so the headings collected in the browser reach it through here
const GuideTocMenu = () => {
  const { toc } = useTocAnchors()
  return (
    <MobileTocSlotPortal>
      <TocMenu items={toc} className="pl-6 pr-8" />
    </MobileTocSlotPortal>
  )
}

export { GuideTocMenu, TocAnchorsProvider }
