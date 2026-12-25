import { GuidesSidebar } from '~/components/GuidesSidebar'
import { GuideTocMenu, TocAnchorsProvider } from '~/features/docs/GuidesMdx.client'
import { PageTitleObserver } from '~/layouts/MobileHeaderSlots'
import type { PropsWithChildren, ReactNode } from 'react'
import { cn } from 'ui'

interface ReferenceBetaPageTemplateProps extends PropsWithChildren {
  /** Plain-text page title, shown in the mobile header once scrolled past. */
  title: string
  header: ReactNode
  backdrop?: ReactNode
}

/**
 * The guide page shell: content column, "on this page" table of contents and
 * the right rail. Headings (`h2`, `h3`) inside the article feed the table of
 * contents.
 */
export function ReferenceBetaPageTemplate({
  title,
  header,
  backdrop,
  children,
}: ReferenceBetaPageTemplateProps) {
  return (
    <TocAnchorsProvider>
      {backdrop}
      <div className="grid grid-cols-12 relative gap-4">
        <GuidesSidebar />
        <div
          className={cn(
            'relative',
            'transition-all ease-out',
            'duration-100',
            'col-span-12 w-full max-w-docs-content mx-auto'
          )}
        >
          <article
            // Used to get headings for the table of contents
            id="sb-docs-guide-main-article"
            className="prose max-w-none"
          >
            <PageTitleObserver title={title} />
            {header}
            <GuideTocMenu />
            {children}
          </article>
        </div>
      </div>
    </TocAnchorsProvider>
  )
}
