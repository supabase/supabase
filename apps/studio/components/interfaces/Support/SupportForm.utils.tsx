// End of third-party imports

import { SupportCategories } from '@supabase/shared-types/out/constants'
import dayjs from 'dayjs'
import { partition } from 'lodash'
import { z } from 'zod'

import {
  CATEGORY_OPTIONS,
  MFA_RESET_SECURITY_ISSUE,
  type ExtendedSupportCategories,
} from './Support.constants'
import type { Organization } from '@/data/organizations/organizations-query'
import { getProjectDetail } from '@/data/projects/project-detail-query'
import { parseSearch, searchParamsToRecord, stringifySearch } from '@/lib/router-search-params'
import { searchString } from '@/lib/search-params'

export const NO_PROJECT_MARKER = 'no-project'
export const NO_ORG_MARKER = 'no-org'

export const DISABLE_SUPPORT_ACCESS_CATEGORIES: ExtendedSupportCategories[] = [
  SupportCategories.ACCOUNT_DELETION,
  SupportCategories.SALES_ENQUIRY,
  SupportCategories.REFUND,
]

export function formatSubject({
  subject,
  category,
  securityIssueType,
  mfaResetMemberEmail,
}: {
  subject: string
  category: ExtendedSupportCategories
  securityIssueType?: string
  mfaResetMemberEmail?: string
}): string {
  if (
    category === 'Security' &&
    securityIssueType === MFA_RESET_SECURITY_ISSUE &&
    mfaResetMemberEmail
  ) {
    return `[Security: ${MFA_RESET_SECURITY_ISSUE} for ${mfaResetMemberEmail}] ${subject}`
  }
  if (category === 'Security' && securityIssueType) {
    return `[Security: ${securityIssueType}] ${subject}`
  }
  return subject
}

// General security questions go to Support for triage, so they keep the "Others" type
export function formatCategory({
  category,
  securityIssueType,
}: {
  category: ExtendedSupportCategories
  securityIssueType?: string
}): ExtendedSupportCategories {
  if (category === 'Security' && securityIssueType === 'Other') return 'Others'
  return category
}

export function canAllowSupportAccess(
  category: ExtendedSupportCategories | undefined,
  projectRef: string
): boolean {
  return (
    !!category &&
    !DISABLE_SUPPORT_ACCESS_CATEGORIES.includes(category) &&
    projectRef !== NO_PROJECT_MARKER
  )
}

export const formatMessage = ({
  message,
  attachments = [],
  error,
}: {
  message: string
  attachments?: Array<string>
  error: string | null | undefined
}) => {
  const [harFiles, images] = partition(attachments, (x) => x.split('?token')[0].endsWith('.har'))
  const errorString = error != null ? `\n\nError: ${error}` : ''

  const imagesString = images.length > 0 ? `\n\nImage Attachments:\n${images.join('\n\n')}` : ''
  const harFilesString = harFiles.length > 0 ? `\n\nHAR Files:\n${harFiles.join('\n\n')}` : ''

  return `${message}${errorString}${imagesString}${harFilesString}`
}

export const formatStudioVersion = (commit: { commitSha: string; commitTime: string }): string => {
  const formattedTime =
    commit.commitTime === 'unknown'
      ? 'unknown time'
      : dayjs(commit.commitTime).format('YYYY-MM-DD HH:mm:ss Z')
  return `SHA ${commit.commitSha} deployed at ${formattedTime}`
}

export function getOrgSubscriptionPlan(orgs: Organization[] | undefined, orgSlug: string | null) {
  if (!orgs || !orgSlug) return undefined

  const selectedOrg = orgs?.find((org) => org.slug === orgSlug)
  const subscriptionPlanId = selectedOrg?.plan.id
  return subscriptionPlanId
}

const categoryOptionLookup = new Map<string, ExtendedSupportCategories>(
  CATEGORY_OPTIONS.map((option) => [option.value.toLowerCase(), option.value])
)

function parseSupportCategory(value: unknown): ExtendedSupportCategories | null {
  const unwrapped = Array.isArray(value) ? value[0] : value
  if (typeof unwrapped !== 'string') return null
  return categoryOptionLookup.get(unwrapped.toLowerCase()) ?? null
}

function isSupportCategory(value: unknown): value is ExtendedSupportCategories {
  return typeof value === 'string' && categoryOptionLookup.has(value.toLowerCase())
}

const supportCategoryField = z
  .preprocess(
    (value) => parseSupportCategory(value) ?? undefined,
    z.custom<ExtendedSupportCategories>(isSupportCategory)
  )
  .optional()
  .catch(undefined) as unknown as z.ZodType<
  ExtendedSupportCategories | undefined,
  z.ZodTypeDef,
  ExtendedSupportCategories | undefined
>

export const supportFormSearchSchema = z.object({
  projectRef: searchString(),
  orgSlug: searchString(),
  category: supportCategoryField,
  subject: searchString(),
  message: searchString(),
  // Not `error`: auth-js treats `?error=` in any URL as a failed auth redirect
  errorMessage: searchString(),
  errorCode: z
    .string()
    .regex(/^[a-z0-9_]{1,64}$/)
    .optional()
    .catch(undefined),
  /** Sentry event ID */
  sid: searchString(),
})

function parseSupportFormInitialParams(record: Record<string, unknown>) {
  const parsed = supportFormSearchSchema.parse(record)
  return {
    projectRef: parsed.projectRef ?? '',
    orgSlug: parsed.orgSlug ?? '',
    category: parsed.category ?? null,
    subject: parsed.subject ?? '',
    message: parsed.message ?? '',
    errorMessage: parsed.errorMessage ?? null,
    errorCode: parsed.errorCode ?? null,
    sid: parsed.sid ?? null,
  }
}

export type SupportFormUrlKeys = ReturnType<typeof parseSupportFormInitialParams>

export function loadSupportFormInitialParams(
  input: string | URLSearchParams | Record<string, unknown>
): SupportFormUrlKeys {
  const record =
    typeof input === 'string'
      ? parseSearch(input)
      : input instanceof URLSearchParams
        ? searchParamsToRecord(input)
        : input
  return parseSupportFormInitialParams(record)
}

export function loadSupportFormInitialParamsFromObject(
  initialParams: Partial<SupportFormUrlKeys>
): SupportFormUrlKeys {
  return parseSupportFormInitialParams(initialParams)
}

export function createSupportFormUrl(initialParams: Partial<SupportFormUrlKeys>) {
  const record: Record<string, string> = {}
  if (initialParams.projectRef) record.projectRef = initialParams.projectRef
  if (initialParams.orgSlug) record.orgSlug = initialParams.orgSlug
  if (initialParams.category) {
    const normalized = parseSupportCategory(initialParams.category)
    if (normalized) record.category = normalized
  }
  if (initialParams.subject) record.subject = initialParams.subject
  if (initialParams.message) record.message = initialParams.message
  if (initialParams.errorMessage != null) record.errorMessage = initialParams.errorMessage
  if (initialParams.errorCode != null) record.errorCode = initialParams.errorCode
  if (initialParams.sid != null) record.sid = initialParams.sid
  const query = stringifySearch(record)
  return `/support/new${query}`
}

/**
 * Determines which organization to select based on combination of:
 * - Selected project (if any)
 * - URL param (if any)
 * - Fallback
 */
export async function selectInitialOrgAndProject({
  projectRef,
  orgSlug,
  orgs,
}: {
  projectRef: string | null
  orgSlug: string | null
  orgs: Organization[]
}): Promise<{ projectRef: string | null; orgSlug: string | null }> {
  if (projectRef) {
    try {
      const projectDetails = await getProjectDetail({ ref: projectRef })
      const projectOrg = orgs.find((o) => o.id === projectDetails?.organization_id)
      if (projectOrg?.slug) {
        return {
          projectRef,
          orgSlug: projectOrg.slug,
        }
      }
    } catch {
      // Can safely ignore, fall through to the orgSlug fallback below
    }
  }

  // Reached when there's no projectRef, or the project lookup above failed to
  // resolve a known org (e.g. the Management API request errored). Returning
  // `projectRef` here (rather than hardcoding `null`) preserves it when we
  // still have one, instead of silently discarding it.
  if (orgSlug) {
    const org = orgs.find((o) => o.slug === orgSlug)
    if (org?.slug) {
      return {
        projectRef,
        orgSlug: org.slug,
      }
    }
  }

  return {
    projectRef: null,
    orgSlug: orgs[0]?.slug ?? null,
  }
}

// Chrome blocks scrollIntoView (triggered by .focus()) when overflow-x: hidden and
// overflow-y: auto are on the same element. Manually scroll the sidebar instead.
export function scrollToRequiredField(formId: string, fieldName: string) {
  const form = document.getElementById(formId)
  if (!form) return

  // Selects use data-support-field since they have no name attr; inputs/textareas use name.
  const el =
    form.querySelector(`[data-support-field="${fieldName}"]`) ??
    form.querySelector(`[name="${fieldName}"]`)
  if (!(el instanceof HTMLElement)) return

  const scrollContainer = findScrollableParent(el)
  if (scrollContainer) {
    const offset = el.getBoundingClientRect().top - scrollContainer.getBoundingClientRect().top - 80
    scrollContainer.scrollTo({ top: scrollContainer.scrollTop + offset, behavior: 'smooth' })
  }

  el.focus({ preventScroll: true })
}

function findScrollableParent(el: HTMLElement): HTMLElement | null {
  let parent = el.parentElement
  while (parent && parent !== document.body) {
    const { overflowY } = window.getComputedStyle(parent)
    if (overflowY === 'auto' || overflowY === 'scroll') return parent
    parent = parent.parentElement
  }
  return null
}
