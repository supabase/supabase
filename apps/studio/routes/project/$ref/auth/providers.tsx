import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { PageContainer } from 'ui-patterns/PageContainer'
import { z } from 'zod'

import { AuthProvidersForm } from '@/components/interfaces/Auth/AuthProvidersForm'
import { BasicAuthSettingsForm } from '@/components/interfaces/Auth/BasicAuthSettingsForm'
import { CustomAuthProviders } from '@/components/interfaces/Auth/CustomAuthProviders'
import {
  CUSTOM_PROVIDERS_SORT_VALUES,
  DEFAULT_CUSTOM_PROVIDERS_SORT,
} from '@/components/interfaces/Auth/CustomAuthProviders/customProviders.utils'
import { AuthProvidersLayout } from '@/components/layouts/AuthLayout/AuthProvidersLayout'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { searchBoolean, searchEnum, searchString } from '@/lib/search-params'

const AUTH_PROVIDERS_SEARCH_DEFAULTS = {
  provider: '',
  new: false,
  sort: DEFAULT_CUSTOM_PROVIDERS_SORT,
}

const authProvidersSearchSchema = z.object({
  provider: searchString(''),
  new: searchBoolean(false),
  sort: searchEnum(CUSTOM_PROVIDERS_SORT_VALUES, DEFAULT_CUSTOM_PROVIDERS_SORT),
})

export const Route = createFileRoute('/project/$ref/auth/providers')({
  validateSearch: authProvidersSearchSchema,
  search: { middlewares: [stripSearchParams(AUTH_PROVIDERS_SEARCH_DEFAULTS)] },
  component: AuthProvidersRoute,
  // AuthProvidersLayout wraps in <AuthLayout> internally; the auth.tsx
  // shell skips its own AuthLayout wrap so we don't double-wrap (and
  // double withAuth + ProjectLayout).
  staticData: {
    skipAuthLayout: true,
  },
})

function AuthProvidersRoute() {
  return (
    <AuthProvidersLayout>
      <ProvidersPage />
    </AuthProvidersLayout>
  )
}

function ProvidersPage() {
  const showProviders = useIsFeatureEnabled('authentication:show_providers')
  const showCustomProviders = useIsFeatureEnabled('authentication:show_custom_providers')

  return (
    <PageContainer size="default">
      <BasicAuthSettingsForm />
      {showProviders && <AuthProvidersForm />}
      {showCustomProviders && <CustomAuthProviders />}
    </PageContainer>
  )
}
