import { PermissionAction } from '@supabase/shared-types/out/constants'
import { getRouteApi } from '@tanstack/react-router'
import { useIntersectionObserver } from '@uidotdev/usehooks'
import { useParams } from 'common'
import { Fragment, useEffect, useMemo, useRef } from 'react'
import { Card, cn, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'ui'
import {
  PageSection,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { OAuthAppsAuthorizedRow } from './OAuthAppsAuthorizedRow'
import { AlertError } from '@/components/ui/AlertError'
import { NoPermission } from '@/components/ui/NoPermission'
import { useOAuthApprovalsQuery } from '@/data/oauth-apps/oauth-apps-approvals-query'
import { useAsyncCheckPermissions } from '@/hooks/misc/useCheckPermissions'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'

const routeApi = getRouteApi('/_app/org/$slug/apps')

export const OAuthAppsAuthorizedList = () => {
  const { slug } = useParams()
  const updateSearch = useUpdateSearch('/_app/org/$slug/apps')
  const accessApp = routeApi.useSearch({ select: (search) => search.access_app ?? null })
  const handleCloseLinkedAccess = () => void updateSearch({ access_app: undefined })
  const headingRef = useRef<HTMLHeadingElement>(null)
  const handleFocusFallback = () => headingRef.current?.focus()

  const { can: canReadOAuthApps, isLoading: isLoadingPermissions } = useAsyncCheckPermissions(
    PermissionAction.READ,
    'approved_oauth_apps'
  )

  const { can: canRevokeOAuthApps } = useAsyncCheckPermissions(
    PermissionAction.DELETE,
    'approved_oauth_apps'
  )

  const {
    data,
    isPending,
    isSuccess,
    isError,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useOAuthApprovalsQuery({ slug })

  const [sentinelRef, entry] = useIntersectionObserver({
    root: null,
    threshold: 0,
    rootMargin: '0px',
  })

  const needsLinkedApp = Boolean(
    accessApp &&
    !data?.pages.some((page) => page.data.some((approval) => approval.id === accessApp))
  )

  useEffect(() => {
    if (
      hasNextPage &&
      (entry?.isIntersecting || needsLinkedApp) &&
      !isFetchingNextPage &&
      !isError
    ) {
      fetchNextPage()
    }
  }, [
    hasNextPage,
    entry?.isIntersecting,
    needsLinkedApp,
    fetchNextPage,
    isFetchingNextPage,
    isError,
  ])

  const statusText = useMemo(() => {
    if (isFetchingNextPage) return 'Loading more authorized apps...'
    if (isPending || isLoadingPermissions) return 'Loading...'
    return 'Authorized apps loaded'
  }, [isPending, isLoadingPermissions, isFetchingNextPage])

  const hasAuthorizedApps = isSuccess && data.pages.length > 0 && data.pages[0].data.length > 0

  return (
    <PageSection id="authorized-apps">
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle ref={headingRef} tabIndex={-1}>
            Authorized apps
          </PageSectionTitle>
          <PageSectionDescription>
            Applications that have access to your organizations and projects
          </PageSectionDescription>
        </PageSectionSummary>
      </PageSectionMeta>

      <PageSectionContent className="space-y-4">
        <p aria-live="polite" className="sr-only">
          {statusText}
        </p>
        {(isPending || isLoadingPermissions) && !isFetchingNextPage && (
          <div className="space-y-2">
            <ShimmeringLoader />
            <ShimmeringLoader className="w-3/4" />
          </div>
        )}

        {!isLoadingPermissions && !canReadOAuthApps && (
          <NoPermission resourceText="view authorized apps" />
        )}

        {isError && <AlertError subject="Failed to retrieve authorized apps" error={error} />}

        {isSuccess && canReadOAuthApps && (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    className={cn(
                      hasAuthorizedApps
                        ? 'w-[54px] min-w-[54px] max-w-[54px]'
                        : 'w-0 min-w-0 max-w-0 p-0',
                      !hasAuthorizedApps && 'text-foreground-muted'
                    )}
                  >
                    <span className="sr-only">Application icon</span>
                  </TableHead>
                  <TableHead
                    className={cn(
                      hasAuthorizedApps && 'pl-0',
                      !hasAuthorizedApps && 'text-foreground-muted'
                    )}
                  >
                    App
                  </TableHead>
                  <TableHead className={cn(!hasAuthorizedApps && 'text-foreground-muted')}>
                    Access
                  </TableHead>
                  <TableHead className="text-right">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.pages.length === 0 || data.pages[0].data.length === 0 ? (
                  <TableRow className="[&>td]:hover:bg-inherit">
                    <TableCell colSpan={4}>
                      <p className="text-sm text-foreground">No results found</p>
                      <p className="text-sm text-foreground-lighter">
                        No apps have been authorized in this organization yet.
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  <>
                    {data.pages.map((page, pageIndex) => (
                      <Fragment key={pageIndex}>
                        {page.data.map((approval, index) => (
                          <OAuthAppsAuthorizedRow
                            key={approval.id}
                            approval={approval}
                            onCloseLinkedAccess={
                              approval.id === accessApp ? handleCloseLinkedAccess : undefined
                            }
                            className={cn(
                              // Avoid a double bottom border when next page isn't loading
                              pageIndex === data.pages.length - 1 &&
                                index === page.data.length - 1 &&
                                !isFetchingNextPage &&
                                'border-none'
                            )}
                            canRevoke={canRevokeOAuthApps}
                            onFocusFallback={handleFocusFallback}
                          />
                        ))}
                      </Fragment>
                    ))}
                    <TableRow ref={sentinelRef} className="[&>td]:hover:bg-inherit">
                      <TableCell colSpan={4} className={isFetchingNextPage ? '' : 'p-0'}>
                        <p aria-live="polite" className="text-sm text-foreground-lighter">
                          {isFetchingNextPage ? 'Loading...' : ''}
                        </p>
                      </TableCell>
                    </TableRow>
                  </>
                )}
              </TableBody>
            </Table>
          </Card>
        )}
      </PageSectionContent>
    </PageSection>
  )
}
