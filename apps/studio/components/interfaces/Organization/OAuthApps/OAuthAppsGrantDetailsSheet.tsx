import { useParams } from '@tanstack/react-router'
import { useIntersectionObserver } from '@uidotdev/usehooks'
import { BuildingIcon, UserIcon } from 'lucide-react'
import { ComponentProps, useEffect, useRef } from 'react'
import { Button, SheetContent, SheetFooter, SheetHeader, SheetSection, SheetTitle } from 'ui'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { IdCopyChip } from './IdCopyChip'
import { OAuthGrantAccess } from './OAuthGrantAccess'
import { OAuthGrantAccordion } from './OAuthGrantAccordionItem'
import { AlertError } from '@/components/ui/AlertError'
import { OAuthApproval } from '@/data/oauth-apps/oauth-apps-approvals-query'
import { useOAuthAppMemberGrantsQuery } from '@/data/oauth-apps/oauth-apps-member-grants-query'

interface OAuthAppsGrantDetailsSheetProps extends ComponentProps<typeof SheetContent> {
  approval: OAuthApproval
  onRevoke?: () => void
}

export const OAuthAppsGrantDetailsSheet = ({
  approval,
  onRevoke,
  ...props
}: OAuthAppsGrantDetailsSheetProps) => {
  const titleRef = useRef<HTMLHeadingElement>(null)
  const slug = useParams({ from: '/_app/org/$slug', select: (p) => p.slug })
  const {
    data,
    error,
    isPending,
    isError,
    isSuccess,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useOAuthAppMemberGrantsQuery({ slug, appId: approval.id })

  const [sentinelRef, entry] = useIntersectionObserver({
    root: null,
    threshold: 0,
    rootMargin: '0px',
  })

  useEffect(() => {
    if (hasNextPage && entry?.isIntersecting && !isFetchingNextPage && !isError) {
      fetchNextPage()
    }
  }, [hasNextPage, entry?.isIntersecting, fetchNextPage, isFetchingNextPage, isError])

  const grants = data?.pages.flatMap((page) => page.data) ?? []
  const organizationGrants = grants.filter(
    (grant) => grant.attributes.kind === 'organization_bound'
  )
  const memberGrants = grants.filter((grant) => grant.attributes.kind === 'member_bound')
  const isEmpty = grants.length === 0
  let statusText = 'Grants loaded'
  if (isFetchingNextPage) statusText = 'Loading more grants...'
  else if (isPending) statusText = 'Loading grants...'
  else if (isError) statusText = ''

  return (
    <SheetContent
      size="lg"
      className="flex flex-col gap-0"
      aria-describedby={undefined}
      {...props}
      onOpenAutoFocus={(event) => {
        event.preventDefault()
        titleRef.current?.focus()
      }}
    >
      <SheetHeader className="border-b pr-12 text-left">
        <SheetTitle ref={titleRef} tabIndex={-1} className="outline-none">
          Access for {approval.attributes.app.name}
        </SheetTitle>
      </SheetHeader>
      <SheetSection className="min-h-0 grow overflow-y-auto">
        <h2 className="mb-2 text-base font-medium">Details</h2>
        <dl className="mt-3 mb-8 rounded-md border bg-surface-75 px-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 py-3">
            <dt className="text-foreground-light">App ID</dt>
            <dd className="min-w-0 break-all">
              <IdCopyChip id={approval.id} label="Copy app ID" />
            </dd>
          </div>
        </dl>
        <p aria-live="polite" className="sr-only">
          {statusText}
        </p>
        {isPending && <ShimmeringLoader />}
        {isError && <AlertError subject="Failed to retrieve grants" error={error} />}
        {isSuccess && isEmpty && (
          <p className="text-sm text-foreground-light">
            No grants have been authorized for this application.
          </p>
        )}
        {organizationGrants.map((grant) => (
          <OAuthGrantAccess
            key={grant.id}
            id={grant.id}
            title="Organization access"
            scopes={grant.attributes.approved_scopes}
            projects={grant.attributes.projects ?? undefined}
            icon={<BuildingIcon size={16} />}
            expanded
          />
        ))}
        {memberGrants.length > 0 && (
          <>
            <h2 className="-mx-5 mb-3 mt-8 border-t px-5 pt-6 text-base font-medium">
              Member access
            </h2>
            <OAuthGrantAccordion defaultValue={[memberGrants[0].id]}>
              {memberGrants.map((grant) => (
                <OAuthGrantAccess
                  key={grant.id}
                  id={grant.id}
                  title={
                    grant.attributes.user?.email ?? grant.attributes.user?.username ?? 'Member'
                  }
                  scopes={grant.attributes.approved_scopes}
                  projects={grant.attributes.projects ?? undefined}
                  icon={<UserIcon size={16} />}
                />
              ))}
            </OAuthGrantAccordion>
          </>
        )}
        <p ref={sentinelRef} className="text-sm text-foreground-light">
          {isFetchingNextPage ? 'Loading...' : ''}
        </p>
      </SheetSection>
      {onRevoke && (
        <SheetFooter className="border-t">
          <Button variant="danger" onClick={onRevoke}>
            Revoke access
          </Button>
        </SheetFooter>
      )}
    </SheetContent>
  )
}
