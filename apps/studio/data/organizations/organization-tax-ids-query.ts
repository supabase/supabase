import { useQuery } from '@tanstack/react-query'

import { organizationKeys } from './keys'
import { get, handleError } from '@/data/fetchers'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomQueryOptions } from '@/types'

export type OrganizationTaxIdsVariables = {
  slug?: string
}

export async function getOrganizationTaxIds(
  { slug }: OrganizationTaxIdsVariables,
  signal?: AbortSignal
) {
  if (!slug) throw new Error('slug is required')

  const { data, error } = await get(`/platform/organizations/{slug}/tax-ids`, {
    params: { path: { slug } },
    signal,
  })
  if (error) throw handleError(error)

  return data.tax_ids
}

export type OrganizationTaxIdsData = Awaited<ReturnType<typeof getOrganizationTaxIds>>
export type OrganizationTaxIdsError = StudioError

export const useOrganizationTaxIdsQuery = <TData = OrganizationTaxIdsData>(
  { slug }: OrganizationTaxIdsVariables,
  {
    enabled = true,
    ...options
  }: UseCustomQueryOptions<OrganizationTaxIdsData, OrganizationTaxIdsError, TData> = {}
) => {
  const { can: canReadSubscriptions } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.ORGANIZATION.BILLING_READ
  )

  return useQuery<OrganizationTaxIdsData, OrganizationTaxIdsError, TData>({
    queryKey: organizationKeys.taxIds(slug),
    queryFn: ({ signal }) => getOrganizationTaxIds({ slug }, signal),
    enabled: enabled && typeof slug !== 'undefined' && canReadSubscriptions,
    ...options,
  })
}
