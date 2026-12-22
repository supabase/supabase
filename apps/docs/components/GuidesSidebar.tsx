'use client'

import { Feedback } from '~/components/Feedback'
import { VideoPreview } from '~/components/VideoPreview'
import { HeadingSlotCrumb } from '~/layouts/HeadingSlot'
import { RightRailPortal } from '~/layouts/RightRail'
import { useSendTelemetryEvent } from '~/lib/telemetry'
import { isFeatureEnabled } from 'common'
import { PREFERRED_SOURCE_URL } from 'common/markdown-affordance'
import { Google } from 'icons'
import { usePathname } from 'next/navigation'
import { cn, IconGitHubSolid } from 'ui'
import { ExpandableVideo } from 'ui-patterns/ExpandableVideo'
import { TocPrimitive, TOCScrollArea } from 'ui-patterns/Toc'
import type { TOCItemType } from 'ui-patterns/Toc/server/get-toc'
import { toTocTree } from 'ui-patterns/Toc/toc'

import { useTocAnchors } from '../features/docs/GuidesMdx.state'

interface TOCHeader {
  id?: string
  text: string
  link: string
  level: number
}

interface GuidesSidebarProps {
  video?: string
  videoTitle?: string
  hideToc?: boolean
  editHref?: string
}

interface GuidePageLinksProps {
  editHref?: string
  className?: string
}

interface GuideTocProps {
  toc: TOCItemType[]
  activeUrl: string | undefined
}

interface GuideTocLinkProps {
  item: TOCItemType
  isActive: boolean
  hasActiveBar?: boolean
  className?: string
}

// the rail content, shared by the portaled sidebar and the rail the guide page renders itself
const GuideRailContent = ({ video, videoTitle, hideToc, editHref }: GuidesSidebarProps) => {
  const pathname = usePathname()
  const { toc } = useTocAnchors()
  const activeIndex = Math.max(TocPrimitive.useTopActiveIndex(toc), 0)
  const tocVideoPreview = `https://img.youtube.com/vi/${video}/0.jpg`

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-8 px-6 pt-6">
        {video ? (
          <ExpandableVideo
            imgUrl={tocVideoPreview}
            videoId={video}
            videoTitle={videoTitle}
            trigger={<VideoPreview imgUrl={tocVideoPreview} />}
            triggerContainerClassName="rounded-lg focus-ring"
          />
        ) : null}
        {hideToc || toc.length === 0 ? null : (
          <GuideToc toc={toc} activeUrl={toc[activeIndex]?.url} />
        )}
      </div>
      <footer className="shrink-0 border-t py-2 pl-6 pr-4">
        <GuidePageLinks editHref={editHref} />
      </footer>
      <HeadingSlotCrumb key={pathname} heading={toc[activeIndex]} index={activeIndex} />
    </>
  )
}

// for pages whose layout has a rail slot and render into it from inside the page
const GuidesSidebar = (props: GuidesSidebarProps) => (
  <RightRailPortal>
    <GuideRailContent {...props} />
  </RightRailPortal>
)

// the rail in the page's own markup, so the server renders it. `data-docs-right-rail` tells the top bar
// to draw its divider above the rail
const GuideRail = (props: GuidesSidebarProps) => (
  <aside
    data-docs-right-rail
    className="hidden lg:block w-(--docs-side-column-width) shrink-0 border-l"
  >
    <div className="sticky top-(--header-height) flex h-[calc(100vh-var(--header-height))] flex-col">
      <GuideRailContent {...props} />
    </div>
  </aside>
)

const GuidePageLinks = ({ editHref, className }: GuidePageLinksProps) => {
  const pathname = usePathname()
  const sendTelemetryEvent = useSendTelemetryEvent()
  const showFeedback = isFeatureEnabled('feedback:docs')

  const handlePreferredSourceClick = () =>
    sendTelemetryEvent({ action: 'preferred_source_clicked', properties: { pageType: 'guide' } })

  return (
    <ul className={cn('flex flex-col', className)}>
      {showFeedback ? (
        <li className="-ml-2.5 flex h-8 items-center">
          <Feedback key={pathname} variant="rail" className="w-full" />
        </li>
      ) : null}
      <li>
        <a
          href={PREFERRED_SOURCE_URL}
          target="_blank"
          rel="noreferrer noopener"
          onClick={handlePreferredSourceClick}
          className="group -mr-0.5 -ml-2.5 flex h-8 items-center gap-2 rounded-md py-2 pr-2.5 pl-2 text-sm text-foreground-light hover:text-foreground focus-inset focus-visible:text-foreground"
        >
          <Google
            aria-hidden
            className="size-4 text-foreground-lighter group-hover:text-foreground group-focus-visible:text-foreground"
          />
          Prefer on Google
        </a>
      </li>
      {editHref ? (
        <li>
          <a
            href={editHref}
            target="_blank"
            rel="noreferrer noopener edit"
            className="group -mr-0.5 -ml-2.5 flex h-8 items-center gap-2 rounded-md py-2 pr-2.5 pl-2 text-sm text-foreground-light hover:text-foreground focus-inset focus-visible:text-foreground"
          >
            <IconGitHubSolid
              aria-hidden
              size={16}
              className="text-foreground-lighter group-hover:text-foreground group-focus-visible:text-foreground"
            />
            Edit this page
          </a>
        </li>
      ) : null}
    </ul>
  )
}

const GuideToc = ({ toc, activeUrl }: GuideTocProps) => (
  <nav aria-label="On this page" className="flex min-h-0 flex-1 flex-col">
    <TOCScrollArea className="-ms-2 -me-4 pe-4">
      <ul className="flex flex-col gap-1 px-2 pb-6">
        {toTocTree(toc).map(({ item, children }) => (
          <li key={item.url} className={cn(children.length > 0 && 'pt-2 first:pt-0')}>
            <GuideTocLink
              item={item}
              isActive={item.url === activeUrl}
              className={children.length > 0 ? 'font-medium text-foreground-light' : undefined}
            />
            {children.length > 0 ? (
              <ul className="docs-rail-sublist">
                {children.map((child) => (
                  <li key={child.url}>
                    <GuideTocLink item={child} isActive={child.url === activeUrl} hasActiveBar />
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
    </TOCScrollArea>
  </nav>
)

const GuideTocLink = ({ item, isActive, hasActiveBar = false, className }: GuideTocLinkProps) => (
  <TocPrimitive.TOCItem
    href={item.url}
    aria-current={isActive ? 'location' : undefined}
    className={cn('docs-rail-link', hasActiveBar && 'docs-active-bar', className)}
  >
    {item.title}
  </TocPrimitive.TOCItem>
)

export { GuidePageLinks, GuideRail, GuidesSidebar, GuideToc }
export type { TOCHeader }
