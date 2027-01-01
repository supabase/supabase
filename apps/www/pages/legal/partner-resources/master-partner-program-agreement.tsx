import { MDXProvider } from '@mdx-js/react'
import DefaultLayout from '~/components/Layouts/Default'
import SectionContainer from '~/components/Layouts/SectionContainer'
import LegalDocVersions, { type LegalDocVersion } from '~/components/Legal/LegalDocVersions'
import PageBreadcrumb from '~/components/Sections/PageBreadcrumb'
import PageHeader from '~/components/Sections/PageHeader'
import V1 from '~/data/legal/partner-resources/mppa/v1.mdx'
import V2 from '~/data/legal/partner-resources/mppa/v2.mdx'
import mdxComponents from '~/lib/mdx/mdxComponents'
import { NextSeo } from 'next-seo'

const meta = {
  title: 'Master Partner Program Agreement',
  description: 'Supabase Master Partner Program Agreement',
}

const versions: LegalDocVersion[] = [
  { id: 'v2', label: 'Version 2', effectiveDate: 'December 31, 2026', Component: V2 },
  { id: 'v1', label: 'Version 1', effectiveDate: 'May 27, 2026', Component: V1 },
]

export default function MasterPartnerProgramAgreementPage() {
  return (
    <DefaultLayout>
      <NextSeo {...meta} />
      <PageHeader
        breadcrumb={
          <PageBreadcrumb
            items={[
              { label: 'Legal', href: '/legal' },
              { label: 'Partner Legal Resources', href: '/legal#partner-legal-resources' },
            ]}
          />
        }
        h1="Master Partner Program Agreement"
        subheader="The governing agreement for participants in the Supabase partner program."
      />
      <MDXProvider components={mdxComponents()}>
        <SectionContainer className="prose legal-prose">
          <LegalDocVersions versions={versions} />
        </SectionContainer>
      </MDXProvider>
    </DefaultLayout>
  )
}
