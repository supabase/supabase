import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { PageContainer } from 'ui-patterns/PageContainer'
import {
  PageHeader,
  PageHeaderAside,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'
import { PageSection, PageSectionContent } from 'ui-patterns/PageSection'
import { z } from 'zod'

import {
  DEFAULT_OAUTH_APPS_SORT,
  OAUTH_APPS_SORT_VALUES,
} from '@/components/interfaces/Auth/OAuthApps/oauthApps.utils'
import { OAuthAppsList } from '@/components/interfaces/Auth/OAuthApps/OAuthAppsList'
import { DocsButton } from '@/components/ui/DocsButton'
import { DOCS_URL } from '@/lib/constants'
import { searchBoolean, searchEnum, searchString } from '@/lib/search-params'

const OAUTH_APPS_SEARCH_DEFAULTS = {
  sort: DEFAULT_OAUTH_APPS_SORT,
  new: false,
}

const oauthAppsSearchSchema = z.object({
  sort: searchEnum(OAUTH_APPS_SORT_VALUES, DEFAULT_OAUTH_APPS_SORT),
  new: searchBoolean(false),
  edit: searchString(),
  delete: searchString(),
})

export const Route = createFileRoute('/project/$ref/auth/oauth-apps')({
  validateSearch: oauthAppsSearchSchema,
  search: { middlewares: [stripSearchParams(OAUTH_APPS_SEARCH_DEFAULTS)] },
  component: OAuthAppsPage,
  staticData: {
    authLayoutTitle: 'OAuth Apps',
  },
})

function OAuthAppsPage() {
  return (
    <>
      <PageHeader size="default">
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>OAuth Apps</PageHeaderTitle>
          </PageHeaderSummary>
          <PageHeaderAside>
            <DocsButton href={`${DOCS_URL}/guides/auth/oauth-server`} />
          </PageHeaderAside>
        </PageHeaderMeta>
      </PageHeader>
      <PageContainer size="default">
        <PageSection>
          <PageSectionContent>
            <OAuthAppsList />
          </PageSectionContent>
        </PageSection>
      </PageContainer>
    </>
  )
}
