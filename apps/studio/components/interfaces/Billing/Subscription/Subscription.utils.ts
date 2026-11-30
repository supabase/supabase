import type {
  OrgSubscription,
  PlanId,
  ProjectAddonType,
  ProjectSelectedAddon,
} from '@/data/subscriptions/types'
import { IS_PLATFORM } from '@/lib/constants'

export const getAddons = (selectedAddons: ProjectSelectedAddon[]) => {
  const computeInstance = selectedAddons.find((addon) => addon.type === 'compute_instance')
  const pitr = selectedAddons.find((addon) => addon.type === 'pitr')
  const customDomain = selectedAddons.find((addon) => addon.type === 'custom_domain')
  const ipv4 = selectedAddons.find((addon) => addon.type === 'ipv4')

  return { computeInstance, pitr, customDomain, ipv4 }
}

/** Counts a project's instances of a per-instance add-on (e.g. log drains, pipelines) from the org subscription */
export const countProjectAddons = (
  subscription: OrgSubscription | undefined,
  projectRef: string | undefined,
  type: ProjectAddonType
): number =>
  (subscription?.project_addons ?? [])
    .filter((project) => project.ref === projectRef)
    .flatMap((project) => project.addons)
    .filter((addon) => addon.type === type).length

export const subscriptionHasHipaaAddon = (subscription?: OrgSubscription): boolean => {
  if (!IS_PLATFORM) return false

  return (subscription?.addons ?? []).some(
    (addon) => addon.supabase_prod_id === 'addon_security_hipaa'
  )
}

export const billingPartnerLabel = (billingPartner?: string) => {
  if (!billingPartner) return billingPartner

  switch (billingPartner) {
    case 'aws':
      return 'AWS'
    case 'vercel_marketplace':
      return 'Vercel'
    default:
      return billingPartner
  }
}

export type PlanChangeType = 'upgrade' | 'downgrade' | 'none'

export const getPlanChangeType = (
  fromPlan: PlanId | undefined,
  toPlan: PlanId | undefined
): PlanChangeType => {
  const planChangeTypes: Record<PlanId, Record<PlanId, PlanChangeType>> = {
    free: {
      free: 'none',
      pro: 'upgrade',
      team: 'upgrade',
      enterprise: 'upgrade',
      platform: 'upgrade',
    },
    pro: {
      free: 'downgrade',
      pro: 'none',
      team: 'upgrade',
      enterprise: 'upgrade',
      platform: 'upgrade',
    },
    team: {
      free: 'downgrade',
      pro: 'downgrade',
      team: 'none',
      enterprise: 'upgrade',
      platform: 'upgrade',
    },
    enterprise: {
      free: 'downgrade',
      pro: 'downgrade',
      team: 'downgrade',
      enterprise: 'none',
      platform: 'upgrade',
    },
    platform: {
      free: 'downgrade',
      pro: 'downgrade',
      team: 'downgrade',
      enterprise: 'downgrade',
      platform: 'none',
    },
  }

  if (!fromPlan || !toPlan) {
    return 'none'
  }

  return planChangeTypes[fromPlan]?.[toPlan] ?? 'none'
}
