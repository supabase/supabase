import { PermissionAction } from '@supabase/shared-types/out/constants'
import { useQuery } from '@tanstack/react-query'

import { oauthProjectDatabaseAccessQueryOptions } from '@/data/oauth-apps/oauth-apps-project-database-access-query'
import { useAsyncCheckPermissions } from '@/hooks/misc/useCheckPermissions'
import { IS_PLATFORM } from '@/lib/constants'

/**
 * The OAuth apps that rely on database token access for a project, which must be known before
 * token access can be turned on or off.
 */
export function useAuthorizedAppsReview({
  slug,
  projectRef,
  parentProjectRef,
}: {
  slug?: string
  projectRef?: string
  parentProjectRef?: string | null
}) {
  const { can: canReadApps, isLoading: isLoadingAppPermissions } = useAsyncCheckPermissions(
    PermissionAction.READ,
    'approved_oauth_apps'
  )
  const appsQuery = useQuery({
    ...oauthProjectDatabaseAccessQueryOptions({ slug, projectRef }),
    enabled:
      IS_PLATFORM &&
      !parentProjectRef &&
      canReadApps &&
      !isLoadingAppPermissions &&
      Boolean(slug && projectRef),
  })

  const isCheckingApps =
    IS_PLATFORM &&
    (isLoadingAppPermissions || (canReadApps && (appsQuery.isPending || appsQuery.isFetching)))
  const cannotVerifyApps = IS_PLATFORM && (!canReadApps || isCheckingApps || appsQuery.isError)

  return {
    apps: appsQuery.data ?? [],
    error: appsQuery.error,
    isError: appsQuery.isError,
    canReadApps,
    isCheckingApps,
    cannotVerifyApps,
    retry: () => void appsQuery.refetch(),
  }
}
