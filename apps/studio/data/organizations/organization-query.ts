import { QueryClient, useQuery } from '@tanstack/react-query'
import { platformComponents as components } from 'api-types'
import { z } from 'zod'

import { organizationKeys } from './keys'
import { getManagedByFromOrganizationPartner } from './managed-by-utils'
import { get, handleError } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomQueryOptions } from '@/types'

export type OrganizationVariables = { slug?: string }
export type OrganizationDetail = components['schemas']['OrganizationSlugResponse_Output']
export type OrganizationPlanID = OrganizationDetail['plan']['id']

// [Joshen] Temporary patch, to be removed once API changes are deployed and prop lives in OrganizationSlugResponse_Output
const trustedPartnerEligibilitySchema = z.object({
  is_trusted_partner: z.boolean().optional().default(false),
})

export function castOrganizationSlugResponseToOrganization(org: OrganizationDetail) {
  return {
    ...org,
    ...trustedPartnerEligibilitySchema.parse(org),
    billing_email: org.billing_email ?? 'Unknown',
    managed_by: getManagedByFromOrganizationPartner(org.billing_partner, org.integration_source),
    partner_id: org.slug.startsWith('vercel_') ? org.slug.replace('vercel_', '') : undefined,
  }
}

export async function getOrganization({ slug }: OrganizationVariables, signal?: AbortSignal) {
  if (!slug) throw new Error('Organization slug is required')

  const { data, error } = await get('/platform/organizations/{slug}', {
    params: { path: { slug } },
    signal,
  })
  if (error) handleError(error)
  return castOrganizationSlugResponseToOrganization(data)
}

export type OrganizationsData = Awaited<ReturnType<typeof getOrganization>>
export type OrganizationsError = StudioError

export const useOrganizationQuery = <TData = OrganizationsData>(
  { slug }: OrganizationVariables,
  {
    enabled = true,
    ...options
  }: UseCustomQueryOptions<OrganizationsData, OrganizationsError, TData> = {}
) => {
  return useQuery<OrganizationsData, OrganizationsError, TData>({
    queryKey: organizationKeys.detail(slug),
    queryFn: ({ signal }) => getOrganization({ slug }, signal),
    enabled: enabled && typeof slug !== 'undefined',
    ...options,
    staleTime: 30 * 60 * 1000,
  })
}

export function invalidateOrganizationsQuery(client: QueryClient) {
  return client.invalidateQueries({ queryKey: organizationKeys.list() })
}
