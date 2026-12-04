import { useSelectedProjectQuery } from './useSelectedProject'
import {
  getCapability,
  PROJECT_TYPES,
  resolveProjectTypeId,
  type CapabilityResult,
  type ProjectCapability,
  type ProjectTypeDefinition,
} from '@/lib/project-types/project-types'
import { useSparkProjectsMock } from '@/state/spark-projects-mock'

/** Resolves project types for any number of projects, e.g. rows in the org project list */
export function useProjectTypeResolver() {
  const { sparkRefs, graduating } = useSparkProjectsMock()
  const sparkRefSet = new Set(sparkRefs)

  return {
    getProjectType: (project?: {
      ref?: string
      high_availability?: boolean | null
    }): ProjectTypeDefinition => PROJECT_TYPES[resolveProjectTypeId(project, sparkRefSet)],
    isGraduating: (ref?: string) => ref !== undefined && graduating[ref] !== undefined,
  }
}

/** The selected project's type, and whether it's mid-upgrade */
export function useSelectedProjectType() {
  const { data: project, isPending } = useSelectedProjectQuery()
  const { getProjectType, isGraduating } = useProjectTypeResolver()
  const { graduating, graduated, upgradeComplete, upgradeReviewRef } = useSparkProjectsMock()
  const ref = project?.ref
  const isReviewingUpgrade = ref !== undefined && upgradeReviewRef === ref
  const isUpgradeComplete = ref !== undefined && upgradeComplete.includes(ref)

  return {
    projectType: getProjectType(project),
    isPending,
    isGraduating: isGraduating(ref),
    /** When the upgrade started, while it runs */
    graduationStartedAt: ref !== undefined ? graduating[ref] : undefined,
    /** Reviewing what the upgrade does, before starting it */
    isReviewingUpgrade,
    /** Finished upgrading, and the done page hasn't been dismissed yet */
    isUpgradeComplete,
    hasJustGraduated: ref !== undefined && graduated.includes(ref),
  }
}

/**
 * Whether the selected project supports a capability. While the project is loading this reports
 * supported, so nothing flashes away on navigation; pass `isPending` through when a gate must wait.
 */
export function useProjectCapability(
  capability: ProjectCapability
): CapabilityResult & { isPending: boolean } {
  const { projectType, isPending } = useSelectedProjectType()
  return { ...getCapability(projectType.id, capability), isPending }
}
