import { MDXProvider } from '@mdx-js/react'
import DefaultLayout from '~/components/Layouts/Default'
import SectionContainer from '~/components/Layouts/SectionContainer'
import LegalDocVersions, { type LegalDocVersion } from '~/components/Legal/LegalDocVersions'
import PageBreadcrumb from '~/components/Sections/PageBreadcrumb'
import PageHeader from '~/components/Sections/PageHeader'
import V1 from '~/data/legal/customer-resources/data-processing-addendum/v1.mdx'
import V2 from '~/data/legal/customer-resources/data-processing-addendum/v2.mdx'
import V2_1 from '~/data/legal/customer-resources/data-processing-addendum/v2-1.mdx'
import mdxComponents from '~/lib/mdx/mdxComponents'
import { NextSeo } from 'next-seo'

const meta = {
  title: 'Data Processing Addendum',
  description: 'Supabase Data Processing Addendum',
}

const versions: LegalDocVersion[] = [
  { id: 'v2-1', label: 'Version 2.1', effectiveDate: 'December 7, 2026', Component: V2_1 },
  { id: 'v2', label: 'Version 2', effectiveDate: 'December 1, 2026', Component: V2 },
  { id: 'v1', label: 'Version 1', effectiveDate: 'August 1, 2026', Component: V1 },
]

export default function DataProcessingAddendumPage() {
  return (
    <DefaultLayout>
      <NextSeo {...meta} />
      <PageHeader
        breadcrumb={
          <PageBreadcrumb
            items={[
              { label: 'Legal', href: '/legal' },
              { label: 'Privacy Resources', href: '/legal#privacy-resources' },
            ]}
          />
        }
        h1="Data Processing Addendum"
      />
      <MDXProvider components={mdxComponents()}>
        <SectionContainer className="prose">
          <LegalDocVersions versions={versions} />
        </SectionContainer>
      </MDXProvider>
    </DefaultLayout>
  )
}
