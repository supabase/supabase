import { useIntersectionObserver } from '@uidotdev/usehooks'
import { useParams } from 'common'
import { BuildingIcon, UserIcon } from 'lucide-react'
import { ComponentProps, useEffect, useRef } from 'react'
import { Button, SheetContent, SheetFooter, SheetHeader, SheetSection, SheetTitle } from 'ui'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { IdCopyChip } from './IdCopyChip'
import type { PreviewGrant } from './OAuthAppsAuthorizedPreview'
import { OAuthGrantAccess } from './OAuthGrantAccess'
import { OAuthGrantAccordion } from './OAuthGrantAccordionItem'
import { AlertError } from '@/components/ui/AlertError'
import { OAuthApproval } from '@/data/oauth-apps/oauth-apps-approvals-query'
import { useOAuthAppMemberGrantsQuery } from '@/data/oauth-apps/oauth-apps-member-grants-query'

interface OAuthAppsGrantDetailsSheetProps extends ComponentProps<typeof SheetContent> {
  approval: OAuthApproval
  onRevoke?: () => void
  previewGrants?: PreviewGrant[]
}

export const OAuthAppsGrantDetailsSheet = ({
  approval,
  onRevoke,
  previewGrants,
  ...props
}: OAuthAppsGrantDetailsSheetProps) => {
  const titleRef = useRef<HTMLHeadingElement>(null)
  const { slug } = useParams()
  const isPreview = previewGrants != null
  const {
    data,
    error,
    isPending,
    isError,
    isSuccess,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useOAuthAppMemberGrantsQuery({ slug, appId: approval.id }, { enabled: !isPreview })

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

  const grants =
    previewGrants ??
    data?.pages.flatMap((page) =>
      page.data.map(({ id, attributes }) => ({
        id,
        member:
          attributes.kind === 'member_bound'
            ? (attributes.user?.email ?? attributes.user?.username ?? 'Member')
            : undefined,
        scopes: attributes.approved_scopes,
        projects: attributes.projects ?? undefined,
        databaseAccess: undefined,
      }))
    ) ??
    []
  const organizationGrants = grants.filter((grant) => grant.member == null)
  const memberGrants = grants.filter((grant) => grant.member != null)
  const isEmpty = grants.length === 0
  const databaseRoles = (previewGrants ?? []).flatMap(({ databaseAccess }) =>
    databaseAccess ? [databaseAccess.role] : []
  )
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
        <dl className="mt-3 mb-8 divide-y rounded-md border bg-surface-75 px-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 py-3">
            <dt className="text-foreground-light">App ID</dt>
            <dd className="min-w-0 break-all">
              <IdCopyChip id={approval.id} label="Copy app ID" />
            </dd>
          </div>
          {databaseRoles.map((role) => (
            <div key={role} className="flex flex-wrap items-center justify-between gap-4 py-3">
              <dt className="text-foreground-light">Postgres role</dt>
              <dd className="min-w-0 break-all">
                <code>{role}</code>
              </dd>
            </div>
          ))}
        </dl>
        {!isPreview && (
          <p aria-live="polite" className="sr-only">
            {statusText}
          </p>
        )}
        {!isPreview && isPending && <ShimmeringLoader />}
        {!isPreview && isError && <AlertError subject="Failed to retrieve grants" error={error} />}
        {!isPreview && isSuccess && isEmpty && (
          <p className="text-sm text-foreground-light">
            No grants have been authorized for this application.
          </p>
        )}
        {organizationGrants.map((grant) => (
          <OAuthGrantAccess
            key={grant.id}
            id={grant.id}
            title="Organization access"
            scopes={grant.scopes}
            projects={grant.projects}
            databaseAccess={grant.databaseAccess}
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
                  title={grant.member ?? 'Member'}
                  scopes={grant.scopes}
                  projects={grant.projects}
                  databaseAccess={grant.databaseAccess}
                  icon={<UserIcon size={16} />}
                />
              ))}
            </OAuthGrantAccordion>
          </>
        )}
        {!isPreview && (
          <p ref={sentinelRef} className="text-sm text-foreground-light">
            {isFetchingNextPage ? 'Loading...' : ''}
          </p>
        )}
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
