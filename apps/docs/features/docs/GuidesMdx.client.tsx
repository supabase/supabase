'use client'

import { MobileTocSlotPortal } from '~/layouts/MobileHeaderSlots'
import { useEffect, useState, type PropsWithChildren } from 'react'
import { AnchorProvider, TocMenu } from 'ui-patterns/Toc'
import type { TOCItemType } from 'ui-patterns/Toc/server/get-toc'

import { TocAnchorsContext, useSubscribeTocRerender, useTocAnchors } from './GuidesMdx.state'

interface TOCHeader {
  id?: string
  text: string
  link: string
  level: number
}

interface TocAnchorsProviderProps extends PropsWithChildren {
  serverToc?: TOCItemType[]
}

const TocAnchorsProvider = ({ serverToc = [], children }: TocAnchorsProviderProps) => {
  const [tocList, setTocList] = useState<TOCHeader[]>()
  useSubscribeTocRerender()

  // the page html has the toc from the mdx source, and the headings in the dom replace it after hydration
  const toc =
    tocList?.map((item) => ({
      title: item.text,
      url: item.link,
      depth: item.level,
    })) ?? serverToc

  useEffect(() => {
    /**
     * Because we're directly querying the DOM, needs the setTimeout so the DOM
     * update will happen first.
     */
    const timeoutHandle = setTimeout(() => {
      const headings = Array.from(
        document.querySelector('#sb-docs-guide-main-article')?.querySelectorAll('h2, h3') ?? []
      )

      const newHeadings = headings
        // inactive tab panels stay mounted (hidden), so their headings aren't navigable
        .filter(
          (heading) => heading.id && !heading.closest('[role="tabpanel"][data-state="inactive"]')
        )
        .map((heading) => {
          const text = heading.textContent || ''
          const link = heading.id ? `#${heading.id}` : null

          const level = heading.tagName === 'H2' ? 2 : 3

          return { text, link, level } as Partial<TOCHeader>
        })
        .filter((x): x is TOCHeader => !!x && !!x.text && !!x.link && !!x.level)
      setTocList(newHeadings)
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
