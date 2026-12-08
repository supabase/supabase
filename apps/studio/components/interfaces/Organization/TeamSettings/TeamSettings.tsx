import { getRouteApi, useParams } from '@tanstack/react-router'
import { useDebounce } from '@uidotdev/usehooks'
import { SearchIcon } from 'lucide-react'
import { cn, Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { Input } from 'ui-patterns/DataInputs/Input'
import { PageContainer } from 'ui-patterns/PageContainer'
import {
  PageHeader,
  PageHeaderDescription,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'
import { PageSection, PageSectionContent } from 'ui-patterns/PageSection'

import { InviteMemberButton } from './InviteMemberButton'
import { MFA_FILTER_OPTIONS } from './MembersList.constants'
import { MembersView } from './MembersView'
import { DocsButton } from '@/components/ui/DocsButton'
import { FilterPopover } from '@/components/ui/FilterPopover'
import { useOrganizationRolesV2Query } from '@/data/organization-members/organization-roles-query'
import { useOrgProjectsInfiniteQuery } from '@/data/projects/org-projects-infinite-query'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'
import { DOCS_URL } from '@/lib/constants'

const routeApi = getRouteApi('/_app/org/$slug/team')

export const TeamSettings = () => {
  const slug = useParams({ from: '/_app/org/$slug', select: (p) => p.slug })
  const updateSearch = useUpdateSearch('/_app/org/$slug/team')
  const { search: searchString, mfa: mfaFilter, roles: rolesFilter } = routeApi.useSearch()

  const mfaFilterLabel =
    mfaFilter === 'all'
      ? 'MFA status'
      : MFA_FILTER_OPTIONS.find((option) => option.value === mfaFilter)?.label

  const debouncedSearch = useDebounce(searchString, 500)

  const { data: roles } = useOrganizationRolesV2Query({ slug })
  const hasProjectScopedRoles = (roles?.project_scoped_roles ?? []).length > 0
  const organizationRoles = roles?.org_scoped_roles ?? []

  const { data } = useOrgProjectsInfiniteQuery({ slug })
  const totalCount = data?.pages[0].pagination.count ?? 0
  const threshold = 1000

  return (
    <>
      <PageHeader size="default">
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>Team</PageHeaderTitle>
            <PageHeaderDescription>Manage team members and invitations</PageHeaderDescription>
          </PageHeaderSummary>
        </PageHeaderMeta>
      </PageHeader>

      <PageContainer size="default">
        <PageSection className="pt-4 last:pb-0">
          <div className="flex flex-col gap-3 items-center">
            <div className="flex w-full items-center flex-col md:flex-row gap-2 justify-between">
              <div className="flex items-center gap-x-2">
                <Input
                  size="tiny"
                  autoComplete="off"
                  icon={<SearchIcon />}
                  value={searchString}
                  onChange={(e) => void updateSearch({ search: e.target.value })}
                  name="email"
                  id="email"
                  placeholder="Filter members"
                />
                <Select
                  value={mfaFilter}
                  onValueChange={(value) => {
                    const option = MFA_FILTER_OPTIONS.find((item) => item.value === value)
                    if (option) {
                      void updateSearch({ mfa: option.value })
                    }
                  }}
                >
                  <SelectTrigger
                    size="tiny"
                    aria-label="Filter by MFA status"
                    className={cn('w-32 bg-transparent!', mfaFilter === 'all' && 'border-dashed')}
                  >
                    <SelectValue>{mfaFilterLabel}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {MFA_FILTER_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value} className="text-xs">
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FilterPopover
                  name="Roles"
                  options={organizationRoles}
                  labelKey="name"
                  valueKey="name"
                  activeOptions={rolesFilter}
                  onSaveFilters={(values) => void updateSearch({ roles: values })}
                />
              </div>
              <div className="flex flex-row gap-3 w-full md:w-auto">
                <DocsButton href={`${DOCS_URL}/guides/platform/access-control`} />
                <InviteMemberButton />
              </div>
            </div>

            {hasProjectScopedRoles && totalCount > threshold && (
              <Admonition
                type="warning"
                title="This page may not render properly due to the number of projects your account has access to"
                description="We're actively looking into optimizing this page and will make things available as soon as we can!"
              />
            )}

            <PageSectionContent className="w-full">
              <MembersView
                searchString={searchString.length === 0 ? searchString : debouncedSearch}
                mfaFilter={mfaFilter}
                roleNames={rolesFilter}
                totalNumOrgProjects={totalCount}
              />
            </PageSectionContent>
          </div>
        </PageSection>
      </PageContainer>
    </>
  )
}
