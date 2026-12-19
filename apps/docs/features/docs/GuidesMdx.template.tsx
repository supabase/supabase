import Breadcrumbs from '~/components/Breadcrumbs'
import { GuidePageLinks, GuidesSidebar } from '~/components/GuidesSidebar'
import { GuideTocMenu, TocAnchorsProvider } from '~/features/docs/GuidesMdx.client'
import { getMdxToc } from '~/features/docs/MdxBase.toc'
import { MDXRemoteBase } from '~/features/docs/MdxBase'
import type { WithRequired } from '~/features/helpers.types'
import { PageTitleObserver } from '~/layouts/MobileHeaderSlots'
import { UpdatedAtSlotPortal } from '~/layouts/UpdatedAtSlot'
import { resolveBreadcrumbs } from '~/lib/breadcrumbs'
import { PROD_URL } from '~/lib/constants'
import { type GuideFrontmatter } from '~/lib/docs'
import { breadcrumbListSchema, serializeJsonLd, techArticleSchema } from '~/lib/json-ld'
import { mdToPlainText } from '~/lib/md-to-plain-text'
import { SerializeOptions } from '~/types/next-mdx-remote-serialize'
import { Clock } from 'lucide-react'
import { type ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import { cn } from 'ui'

const EDIT_LINK_SYMBOL = Symbol('edit link')
interface EditLink {
  [EDIT_LINK_SYMBOL]: true
  link: string
  includesProtocol: boolean
}

/**
 * Create an object representing a link where the original content can be
 * edited.
 *
 * Takes either a relative path, which will be prefixed with
 * `https://github.com/`, or a full URL including protocol.
 */
const newEditLink = (str: string): EditLink => {
  if (str.startsWith('/')) {
    throw Error(`Edit links cannot start with slashes. Received: ${str}`)
  }

  /**
   * Catch strings that provide FQDNS without https?:
   *
   * At the start of a string, before the first slash, there is a dot
   * surrounded by non-slash characters.
   */
  if (/^[^\/]+\.[^\/]+\//.test(str)) {
    throw Error(`Fully qualified domain names must start with 'https?'. Received: ${str}`)
  }

  return {
    [EDIT_LINK_SYMBOL]: true,
    link: str,
    includesProtocol: str.startsWith('http://') || str.startsWith('https://'),
  }
}

interface BaseGuideTemplateProps {
  meta?: GuideFrontmatter
  content?: string
  children?: ReactNode
  editLink: EditLink
  mdxOptions?: SerializeOptions
  pathname: `/${string}`
  lastUpdated?: string
}

type GuideTemplateProps =
  | WithRequired<BaseGuideTemplateProps, 'children'>
  | WithRequired<BaseGuideTemplateProps, 'content'>

// the page inlines this function's source, so it must not use anything outside its own body
const markHeaderHints = (hints: Record<string, string>) => {
  for (const [name, text] of Object.entries(hints)) {
    document.documentElement.setAttribute(`data-${name}`, '')
    document.documentElement.style.setProperty(`--${name}`, JSON.stringify(text))
  }
}

const formatLastUpdated = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })

const GuideTemplate = ({
  meta,
  content,
  children,
  editLink,
  mdxOptions,
  pathname,
  lastUpdated,
}: GuideTemplateProps) => {
  const hideToc = meta?.hideToc || meta?.hide_table_of_contents
  // the client sidebar gets a string, because the branded edit link cannot cross to the client
  const editHref = editLink.includesProtocol ? editLink.link : `https://github.com/${editLink.link}`
  const breadcrumbChain = resolveBreadcrumbs(pathname)
  const breadcrumbSchema = breadcrumbListSchema({ pathname, chain: breadcrumbChain })
  const breadcrumbJsonLd = breadcrumbSchema ? serializeJsonLd(breadcrumbSchema) : null
  const techArticleJsonLd = meta
    ? serializeJsonLd(
        techArticleSchema({
          url: `${PROD_URL}${pathname}`,
          headline: mdToPlainText(meta.title),
          description: mdToPlainText(meta.description ?? meta.subtitle ?? '') || undefined,
          dateModified: lastUpdated,
        })
      )
    : null

  const timeEstimate = meta?.timeEstimate ? (
    <span className="flex items-center gap-1 whitespace-nowrap">
      <Clock size={14} aria-hidden />
      Estimated time: {meta.timeEstimate} min
    </span>
  ) : null

  const updatedAt = lastUpdated ? (
    <span>
      Updated{' '}
      <time dateTime={new Date(lastUpdated).toISOString()} className="whitespace-nowrap">
        {formatLastUpdated(lastUpdated)}
      </time>
    </span>
  ) : null

  const toc = content ? getMdxToc(content) : undefined
  // the root layout header fills its page slots after hydration, so the page html gives their text first
  const headerHints = JSON.stringify({
    'heading-crumb': toc?.[0]?.title,
    'updated-at': lastUpdated ? `Updated ${formatLastUpdated(lastUpdated)}` : undefined,
  })
    // a heading can hold "</script", which ends the inline script early
    .replaceAll('<', '\\u003c')

  const pageInfo =
    timeEstimate || updatedAt ? (
      <p className="flex items-center gap-x-3 text-sm text-foreground-lighter">
        {timeEstimate}
        {updatedAt}
      </p>
    ) : null

  return (
    <TocAnchorsProvider serverToc={toc}>
      <script
        dangerouslySetInnerHTML={{ __html: `(${markHeaderHints.toString()})(${headerHints})` }}
      />
      <div className={'grid grid-cols-12 relative gap-4'}>
        <GuidesSidebar
          video={meta?.tocVideo}
          videoTitle={meta?.title ? mdToPlainText(meta.title) : undefined}
          hideToc={hideToc}
          editHref={editHref}
        />
        <div
          className={cn(
            'relative',
            'transition-all ease-out',
            'duration-100',
            'col-span-12 w-full max-w-docs-content mx-auto'
          )}
        >
          {techArticleJsonLd && (
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: techArticleJsonLd }}
            />
          )}
          {breadcrumbJsonLd && (
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: breadcrumbJsonLd }}
            />
          )}
          <div
            className={cn(
              'mb-12 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm',
              'lg:hidden'
            )}
          >
            <Breadcrumbs />
            {pageInfo}
          </div>
          <UpdatedAtSlotPortal>{pageInfo}</UpdatedAtSlotPortal>
          <article
            // Used to get headings for the table of contents
            id="sb-docs-guide-main-article"
            data-testid="sb-docs-guide-main-article"
            className="prose max-w-none"
          >
            <header className="mb-12">
              <h1 className="mt-0 mb-0 [&>p]:m-0">
                <PageTitleObserver title={mdToPlainText(meta?.title || 'Supabase Docs')} />
                <ReactMarkdown>{meta?.title || 'Supabase Docs'}</ReactMarkdown>
              </h1>
              {meta?.subtitle && (
                <div className="mt-3 not-prose [&_p]:text-xl [&_p]:leading-7 text-foreground-light [&>p]:m-0">
                  <ReactMarkdown>{meta.subtitle}</ReactMarkdown>
                </div>
              )}
            </header>
            {hideToc ? null : <GuideTocMenu />}

            {content && (
              <MDXRemoteBase source={content} options={mdxOptions} customPreprocess={(x) => x} />
            )}
            {children}

            <footer className="mt-16 not-prose lg:hidden">
              <GuidePageLinks editHref={editHref} className="border-t py-2 pl-3" />
            </footer>
          </article>
        </div>
      </div>
    </TocAnchorsProvider>
  )
}

export { GuideTemplate, newEditLink }
export type { EditLink }
