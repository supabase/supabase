import { getRouteApi, Link, useLocation } from '@tanstack/react-router'
import { ChevronDownIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge, Button, Card, CardHeader, CardTitle, Input } from 'ui'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { ButtonTooltip } from './ButtonTooltip'
import { useFreeProjectLimitCheckQuery } from '@/data/organizations/free-project-limit-check-query'
import { useOrganizationsQuery } from '@/data/organizations/organizations-query'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'
import type { Organization } from '@/types'

export interface ProjectClaimChooseOrgProps {
  onSelect: (orgSlug: string) => void
  maxOrgsToShow?: number
  canCreateNewOrg: boolean
}

const OrganizationCard = ({
  org,
  onSelect,
}: {
  org: Organization
  onSelect: (orgSlug: string) => void
}) => {
  const isFreePlan = org.plan?.id === 'free'
  const { data: membersExceededLimit, isSuccess } = useFreeProjectLimitCheckQuery(
    { slug: org.slug },
    { enabled: isFreePlan }
  )
  const hasMembersExceedingFreeTierLimit = (membersExceededLimit || []).length > 0
  const freePlanWithExceedingLimits = isFreePlan && hasMembersExceedingFreeTierLimit

  return (
    <Card
      key={org.id}
      className="hover:bg-surface-200 rounded-none first:rounded-t-lg last:rounded-b-lg -mb-px"
    >
      <CardHeader className="flex flex-row justify-between border-none space-y-0 space-x-2">
        <CardTitle className="flex items-center gap-2 min-w-0 flex-1">
          <span className="truncate min-w-0" title={org.name}>
            {org.name}
          </span>
          <Badge className="shrink-0">{org.plan?.name}</Badge>
        </CardTitle>
        <ButtonTooltip
          tooltip={{
            content: {
              text:
                isSuccess && freePlanWithExceedingLimits ? (
                  <div className="flex flex-col gap-y-2 w-96 p-2">
                    <p className="leading-normal">
                      Owners and administrators are limited in how many active Free Plan projects
                      they can have across all organizations. Members over the limit:
                    </p>

                    <ul className="pl-6 list-disc">
                      {membersExceededLimit?.map((member, idx: number) => (
                        <li key={`member-${idx}`}>
                          <span>{`${member.primary_email} (Limit: ${member.free_project_limit} free projects)`}</span>
                          <ul className="text-foreground-light list-disc pl-4">
                            {member.free_plan_organizations.map((org) => (
                              <li key={org.slug || org.organization_name}>
                                {org.organization_name}:{' '}
                                {org.projects.map((x) => x.name).join(', ')}
                              </li>
                            ))}
                          </ul>
                        </li>
                      ))}
                    </ul>

                    <p className="leading-normal">
                      They will need to delete, pause, or upgrade one or more of these projects
                      before you can create a free project within this organization.
                    </p>
                  </div>
                ) : undefined,
            },
          }}
          size="small"
          className="shrink-0"
          onClick={() => onSelect(org.slug)}
          disabled={isSuccess && freePlanWithExceedingLimits}
        >
          Choose
        </ButtonTooltip>
      </CardHeader>
    </Card>
  )
}

const routeApi = getRouteApi('/claim-project')

export function OrganizationSelector({
  onSelect,
  maxOrgsToShow = 5,
  canCreateNewOrg,
}: ProjectClaimChooseOrgProps) {
  const {
    data: organizations = [],
    isPending: isLoadingOrgs,
    isSuccess: isSuccessOrgs,
    isError: isErrorOrgs,
  } = useOrganizationsQuery()

  const updateSearch = useUpdateSearch('/claim-project')
  const {
    org: search = '',
    auth_id: authId,
    token,
  } = routeApi.useSearch({ shouldThrow: false }) ?? {}
  const pathname = useLocation({ select: (loc) => loc.pathname })
  const [showAll, setShowAll] = useState(false)

  const filteredOrgs = useMemo(() => {
    if (!search) {
      return showAll ? organizations : organizations.slice(0, maxOrgsToShow)
    }
    return organizations.filter((org) => org.name.toLowerCase().includes(search.toLowerCase()))
  }, [organizations, search, showAll, maxOrgsToShow])

  const newOrgSearch = {
    returnTo: pathname,
    ...(authId ? { auth_id: authId } : {}),
    ...(token ? { token } : {}),
  }

  const onSelectOrg = (orgSlug: string) => {
    onSelect(orgSlug)
    void updateSearch({ org: undefined })
  }

  return (
    <div className="w-full flex flex-col gap-y-4">
      {isLoadingOrgs ? (
        <ShimmeringLoader />
      ) : isErrorOrgs ? (
        <div>Error</div>
      ) : isSuccessOrgs && organizations.length === 0 ? (
        <span className="text-sm text-foreground-light">
          It seems you don't have any organizations yet.
        </span>
      ) : (
        <>
          <Input
            type="text"
            value={search}
            onChange={(e) => void updateSearch({ org: e.target.value || undefined })}
            placeholder="Search..."
          />
          <div>
            {filteredOrgs.length === 0 && (
              <div className="text-center text-foreground-light py-6">No organizations found.</div>
            )}
            {filteredOrgs.map((org) => (
              <OrganizationCard key={org.id} org={org} onSelect={onSelectOrg} />
            ))}
            {organizations.length > maxOrgsToShow && !showAll && !search && (
              <div className="flex justify-center py-2">
                <Button
                  icon={<ChevronDownIcon className="w-4 h-4" />}
                  size="tiny"
                  onClick={() => {
                    void updateSearch({ org: undefined })
                    setShowAll(true)
                  }}
                >
                  Show all organizations
                </Button>
              </div>
            )}
          </div>
        </>
      )}
      {canCreateNewOrg && (
        <Card className="flex items-center justify-between border-dashed pr-6">
          <CardHeader className="border-none">
            <CardTitle>Need a new organization?</CardTitle>
          </CardHeader>
          <Button size="small" className="" asChild>
            <Link to="/new" search={newOrgSearch}>
              New Organization
            </Link>
          </Button>
        </Card>
      )}
    </div>
  )
}
