import { MenuId } from '~/components/Navigation/NavigationMenu/NavigationMenu'
import { reference_api } from '~/components/Navigation/NavigationMenu/NavigationMenu.constants'
import { GuideTocMenu, TocAnchorsProvider } from '~/features/docs/GuidesMdx.client'
import { getSectionsBySlug } from '~/features/docs/Reference.generated.singleton'
import { preprocessMdxWithDefaults } from '~/features/directives/utils'
import { getMdxToc } from '~/features/docs/MdxBase.toc'
import { getRefFrontmatter, getRefMarkdown } from '~/features/docs/Reference.mdx'
import { ReferenceHeadingCrumb, ReferenceNavigation } from '~/features/docs/Reference.navigation'
import { ReferenceContentScrollHandler } from '~/features/docs/Reference.navigation.client'
import { SectionSwitch } from '~/features/docs/Reference.sections'
import {
  ReferenceLinks,
  ReferenceSidebar,
  type ReferenceLink,
} from '~/features/docs/Reference.sidebar'
import { LayoutMainContent } from '~/layouts/DefaultLayout'
import { SidebarSkeleton } from '~/layouts/MainSkeleton'
import { PROD_URL } from '~/lib/constants'
import { serializeJsonLd, techArticleSchema } from '~/lib/json-ld'
import { notFound, redirect } from 'next/navigation'

export async function ApiReferencePage({ path }: { path: Array<string> }) {
  const operationSlug = path[0]

  if (!operationSlug) {
    redirect('/reference/api/introduction')
  }

  return <ApiOperationPage operationSlug={operationSlug} />
}

// DOCS-1268: one endpoint per page, reusing the same SectionSwitch (and
// therefore the same ApiEndpointSection/MarkdownSection) that used to render
// every operation on the single monolithic /reference/api page.
async function ApiOperationPage({ operationSlug }: { operationSlug: string }) {
  const sectionsBySlug = await getSectionsBySlug('api', 'latest')
  const section = sectionsBySlug?.get(operationSlug)
  if (!section) notFound()

  const navigationProps = {
    libraryId: 'api',
    name: 'Management API',
    menuData: reference_api,
    libPath: 'api',
    version: 'latest',
    isLatestVersion: true,
    realNavigation: true,
  }

  const isIntroduction = section.type === 'markdown'
  const [frontmatter, introduction] = isIntroduction
    ? await Promise.all([
        getRefFrontmatter(`api/${section.id}`),
        getRefMarkdown(`api/${section.id}`).then(preprocessMdxWithDefaults),
      ])
    : []
  const additionalLinks = (frontmatter?.links as ReferenceLink[] | undefined) ?? []

  const title = section.title ?? operationSlug
  const techArticleJsonLd = serializeJsonLd(
    techArticleSchema({
      url: `${PROD_URL}/reference/api/${operationSlug}`,
      headline: `Management API: ${title}`,
      description: `Management API reference for the Supabase API: ${title}`,
    })
  )

  return (
    <ReferenceContentScrollHandler
      libPath={navigationProps.libPath}
      version={navigationProps.version}
      isLatestVersion={navigationProps.isLatestVersion}
    >
      <SidebarSkeleton
        menuId={MenuId.RefApi}
        hasRightRail={isIntroduction}
        NavigationMenu={<ReferenceNavigation {...navigationProps} />}
      >
        <LayoutMainContent className="mx-0 pt-6">
          <ReferenceHeadingCrumb {...navigationProps} />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: techArticleJsonLd }}
          />
          {isIntroduction ? (
            <TocAnchorsProvider serverToc={getMdxToc(introduction ?? '')}>
              <div className="grid grid-cols-12 relative gap-4">
                <article
                  id="sb-docs-guide-main-article"
                  className="@container/article col-span-12 min-w-0"
                >
                  <GuideTocMenu />
                  <SectionSwitch libraryId="api" version="latest" section={section} />
                  {additionalLinks.length !== 0 && (
                    <ReferenceLinks links={additionalLinks} className="mt-8 lg:hidden" />
                  )}
                </article>
                <ReferenceSidebar links={additionalLinks} />
              </div>
            </TocAnchorsProvider>
          ) : (
            <article className="@container/article">
              <SectionSwitch libraryId="api" version="latest" section={section} tag="h1" />
            </article>
          )}
        </LayoutMainContent>
      </SidebarSkeleton>
    </ReferenceContentScrollHandler>
  )
}
