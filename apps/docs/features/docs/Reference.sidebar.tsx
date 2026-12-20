'use client'

import { Feedback } from '~/components/Feedback'
import { GuideToc } from '~/components/GuidesSidebar'
import { useTocAnchors } from '~/features/docs/GuidesMdx.state'
import { MdxAnchor } from '~/features/docs/MdxAnchor'
import { RightRailPortal } from '~/layouts/RightRail'
import { isFeatureEnabled } from 'common'
import { usePathname } from 'next/navigation'
import { TocPrimitive } from 'ui-patterns/Toc'

export type ReferenceLink = { title: string; href: string }

interface ReferenceSidebarProps {
  links?: ReferenceLink[]
}

export function ReferenceLinks({
  links,
  className,
}: {
  links: ReferenceLink[]
  className?: string
}) {
  return (
    <div className={className}>
      <h3 className="font-mono text-xs uppercase text-foreground">Additional links</h3>
      <ul className="mt-2 flex flex-col gap-1.5 text-sm">
        {links.map((link) => (
          <li key={link.href}>
            <MdxAnchor href={link.href} className="text-foreground-lighter">
              {link.title}
            </MdxAnchor>
          </li>
        ))}
      </ul>
    </div>
  )
}

export const ReferenceSidebar = ({ links = [] }: ReferenceSidebarProps) => {
  const pathname = usePathname()
  const { toc } = useTocAnchors()
  const activeIndex = Math.max(TocPrimitive.useTopActiveIndex(toc), 0)
  const showFeedback = isFeatureEnabled('feedback:docs')

  return (
    <RightRailPortal>
      <div className="flex min-h-0 flex-1 flex-col gap-8 px-6 pt-6">
        {toc.length !== 0 ? <GuideToc toc={toc} activeUrl={toc[activeIndex]?.url} /> : null}
        {links.length !== 0 ? <ReferenceLinks links={links} className="pb-6" /> : null}
      </div>
      {showFeedback ? (
        <footer className="shrink-0 border-t py-2 pl-6 pr-4">
          <div className="-ml-2.5 flex h-8 items-center">
            <Feedback key={pathname} variant="rail" className="w-full" />
          </div>
        </footer>
      ) : null}
    </RightRailPortal>
  )
}
