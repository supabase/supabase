import { ClientLibHeader } from '~/features/docs/Reference.header'
import { PageCrumbs } from '~/layouts/PageCrumbs'

import { ReferenceBetaMdx } from './ReferenceBeta.markdown'
import { ReferenceBetaPageTemplate } from './ReferenceBeta.pageTemplate'
import { referenceBetaHref, type Library } from './ReferenceBeta.utils'

/**
 * A library's landing page: the same header as the SDK reference pages, the
 * `index.md` introduction, then every definition listed under its category.
 */
export async function ReferenceBetaIndexLayout({ library }: { library: Library }) {
  const { meta, content } = library

  return (
    <ReferenceBetaPageTemplate
      title={meta.title}
      header={
        <div className="not-prose">
          <PageCrumbs
            crumbs={[
              { name: 'Reference', url: '/reference-beta' },
              { name: meta.title, url: referenceBetaHref(library.slug), icon: meta.icon },
            ]}
          />
          <ClientLibHeader
            menuData={{
              title: meta.title,
              ...(meta.icon ? { icon: meta.icon } : {}),
              ...(meta.package ? { pkg: { name: meta.package, repo: meta.repo } } : {}),
            }}
            heading={meta.title}
            className="mt-4 mb-8"
          />
        </div>
      }
    >
      <ReferenceBetaMdx>{content}</ReferenceBetaMdx>
    </ReferenceBetaPageTemplate>
  )
}
