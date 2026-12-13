'use client'

// legacy layout for the docs-ia-mvp-v1 control variant. delete it when option-1 ships
import { AiTools } from '~/components/AiTools'
import { Feedback } from '~/components/Feedback'
import { VideoPreview } from '~/components/VideoPreview'
import { LayoutSwitchButton } from '~/features/DocsLayout/LayoutSwitchButton'
import { isFeatureEnabled } from 'common'
import { usePathname } from 'next/navigation'
import { cn } from 'ui'
import { ExpandableVideo } from 'ui-patterns/ExpandableVideo'
import { TocSection } from 'ui-patterns/Toc'

import { useTocAnchors } from '../features/docs/GuidesMdx.state'

const GuidesSidebar = ({
  className,
  video,
  videoTitle,
  hideToc,
}: {
  className?: string
  video?: string
  videoTitle?: string
  hideToc?: boolean
}) => {
  const pathname = usePathname()
  const { toc } = useTocAnchors()
  const showFeedback = isFeatureEnabled('feedback:docs')
  const tocVideoPreview = `https://img.youtube.com/vi/${video}/0.jpg`

  return (
    <div className={cn('h-fit flex-col', 'px-px', className)}>
      <div className="w-full relative border-l flex flex-col gap-6 lg:gap-8 px-2 h-fit min-h-0">
        {video && (
          <div className="relative pl-5">
            <ExpandableVideo
              imgUrl={tocVideoPreview}
              videoId={video}
              videoTitle={videoTitle}
              trigger={<VideoPreview imgUrl={tocVideoPreview} />}
              triggerContainerClassName="rounded-lg focus-ring"
            />
          </div>
        )}
        {showFeedback && (
          <div className="pl-5">
            <Feedback key={pathname} />
          </div>
        )}
        <div className="pl-5">
          <AiTools
            key={pathname}
            pageType="guide"
            articleId="sb-docs-guide-main-article"
            showAgentSetup
            showPreferredSource
          />
        </div>
        {!hideToc && toc.length !== 0 && (
          <TocSection items={toc} scrollAreaClassName="-me-8.75 pe-8.75" />
        )}
        <LayoutSwitchButton className="ml-5 shrink-0" />
      </div>
    </div>
  )
}

export { GuidesSidebar as LegacyGuidesSidebar }
