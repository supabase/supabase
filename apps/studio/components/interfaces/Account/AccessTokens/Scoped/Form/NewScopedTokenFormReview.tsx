import dayjs from 'dayjs'
import { useMemo, useState } from 'react'
import { Badge, cn } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import {
  PERMISSION_MODE_LABEL,
  sanitizeSelection,
  selectionToScopes,
} from '../../AccessToken.permissions'
import {
  groupFailingResources,
  TOKEN_ROLE_LABEL,
  type TokenAccessEvaluation,
} from '../../AccessToken.roles'
import { useCapabilitySummary } from '../../hooks/useCapabilitySummary'
import { failingResourceLine } from '../ExceedsRoleBadge'
import {
  OrganizationAccessPill,
  ProjectAccessPill,
  useResourceAccessWrap,
} from '../ResourceAccessPills'
import { CapabilitiesSection } from '../TokenCapabilities/CapabilitiesSection'
import { CapabilityLevelToggle } from '../TokenCapabilities/CapabilityLevelToggle'
import { RiskBanner } from '../TokenCapabilities/RiskBanner'
import {
  computeRiskBanner,
  getCapabilityDensityTier,
  type CapabilityLevelFilter,
} from '../TokenCapabilities/TokenCapabilities.utils'
import { EXPIRY_OPTIONS, type TokenFormValues } from './NewScopedTokenForm.utils'
import { useOrganizationsQuery } from '@/data/organizations/organizations-query'
import {
  getEnabledMcpTools,
  PermissionScopeMap,
} from '@/data/scoped-access-tokens/permission-scope-map-query'

interface ReviewStepProps {
  values: TokenFormValues
  access: TokenAccessEvaluation
  permissionScopeMap: PermissionScopeMap | undefined
}

/**
 * Mirrors the token view sheet (risk banner, summary, capability cards) so reviewing a token
 * before creating it looks identical to viewing it afterwards.
 */
export const NewScopedTokenFormReview = ({
  values,
  access,
  permissionScopeMap,
}: ReviewStepProps) => {
  const { data: organizations = [] } = useOrganizationsQuery()
  const selection = useMemo(
    () => sanitizeSelection(values.permissions, values.resourceAccess),
    [values.permissions, values.resourceAccess]
  )
  const grantedScopes = useMemo(() => selectionToScopes(selection), [selection])

  const hasExceedingCapabilities = access.exceedingEntryKeys.length > 0

  // Exceeded permissions grouped by the resource where they fail, so the admonition reads per
  // org/project rather than as one flat permission list.
  const exceedingByResource = useMemo(
    () => groupFailingResources(access, selection),
    [access, selection]
  )

  const risk = useMemo(
    () =>
      computeRiskBanner({
        effectiveSelection: access.effectiveSelection,
        resourceAccess: values.resourceAccess,
        organizationSlugs: values.organizationSlugs,
        projectRefs: values.projectRefs,
      }),
    [access.effectiveSelection, values.resourceAccess, values.organizationSlugs, values.projectRefs]
  )

  const expiresSummary = useMemo(() => {
    if (values.expiresAt === 'custom') {
      return values.customExpiryDate
        ? dayjs(values.customExpiryDate).format('DD MMM, YYYY')
        : 'Custom — no date set'
    }
    return EXPIRY_OPTIONS.find((o) => o.value === values.expiresAt)?.label ?? values.expiresAt
  }, [values])

  const { capabilities } = useCapabilitySummary({
    selection,
    grantedScopes,
    permissionScopeMap,
  })
  const capabilityTier = getCapabilityDensityTier(capabilities.length)
  const [levelFilter, setLevelFilter] = useState<CapabilityLevelFilter>('all')

  const enabledMcpTools = useMemo(
    () => getEnabledMcpTools({ grantedScopes, permissionScopeMap }).sort(),
    [grantedScopes, permissionScopeMap]
  )

  const { containerRef: pillsRef, isWrapped: isResourceAccessWrapped } = useResourceAccessWrap()

  return (
    <div className="space-y-6 px-5 sm:px-6 py-6">
      {hasExceedingCapabilities && (
        <Admonition
          type="warning"
          title="Some permissions exceed your current role for the selected resources"
          description={
            <div className="space-y-2">
              <p>
                A token only works with permissions you currently hold. Requests with these
                permissions will be denied until your role includes them:
              </p>
              {exceedingByResource.map((group) => (
                <div key={`${group.type}:${group.resource.id}`}>
                  <p className="font-medium">{failingResourceLine(group.resource)}</p>
                  <ul className="list-disc pl-4">
                    {group.entries.map((groupEntry) => (
                      <li key={groupEntry.key}>
                        {groupEntry.name} ({PERMISSION_MODE_LABEL[groupEntry.mode]}) — requires{' '}
                        {TOKEN_ROLE_LABEL[groupEntry.requiredRole]}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          }
        />
      )}

      <div className="flex flex-col gap-3">
        <h3 className="font-sans text-sm">Risk assessment</h3>
        <RiskBanner risk={risk} showRoleCaveat={hasExceedingCapabilities} />
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="font-sans text-sm">Token summary</h3>
        <dl className="divide-y rounded-md border bg-surface-300">
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <dt className="shrink-0 text-sm text-foreground-lighter">Name</dt>
            <dd className="text-sm text-foreground">
              {values.tokenName || <span className="text-foreground-lighter">Untitled token</span>}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <dt className="shrink-0 text-sm text-foreground-lighter">Expires</dt>
            <dd className="text-sm text-foreground">{expiresSummary}</dd>
          </div>
          <div
            className={cn(
              'flex flex-col items-start justify-between gap-4 px-4 py-3 sm:flex-row',
              isResourceAccessWrapped ? 'sm:items-start' : 'sm:items-center'
            )}
          >
            <dt className="shrink-0 text-sm text-foreground-lighter">Resource access</dt>
            <dd className="w-full min-w-0 text-sm text-foreground sm:w-auto sm:flex-1">
              <div ref={pillsRef} className="flex flex-wrap justify-start gap-1.5 sm:justify-end">
                {values.resourceAccess === 'organization'
                  ? values.organizationSlugs.map((orgSlug) => (
                      <OrganizationAccessPill
                        key={orgSlug}
                        slug={orgSlug}
                        organization={organizations.find((org) => org.slug === orgSlug)}
                      />
                    ))
                  : null}
                {values.resourceAccess === 'project'
                  ? values.projectRefs.map((projectRef) => (
                      <ProjectAccessPill key={projectRef} projectRef={projectRef} />
                    ))
                  : null}
              </div>
            </dd>
          </div>
        </dl>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="font-sans text-sm">Capabilities</h3>
          {capabilityTier === 'dense' && (
            <CapabilityLevelToggle value={levelFilter} onChange={setLevelFilter} />
          )}
        </div>
        <CapabilitiesSection
          capabilities={capabilities}
          accessEntries={access.entries}
          levelFilter={levelFilter}
        />
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="font-sans text-sm">Available MCP tools</h3>
        {enabledMcpTools.length === 0 ? (
          <span className="text-sm text-foreground-lighter">No MCP tools enabled</span>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {enabledMcpTools.map((tool) => (
              <Badge
                key={tool}
                variant="default"
                className="px-2.5 py-1 font-mono text-xs normal-case tracking-normal"
              >
                {tool}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
