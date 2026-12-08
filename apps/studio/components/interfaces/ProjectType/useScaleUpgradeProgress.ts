import { useEffect, useState } from 'react'

import { SCALE_UPGRADE_STEPS, getUpgradeStepIndex } from './UpgradeProjectDialog.utils'
import { useSelectedProjectType } from '@/hooks/misc/useProjectType'
import { GRADUATION_DURATION_MS } from '@/state/spark-projects-mock'

const TICK_MS = 500

export type ScaleUpgradeStage = 'review' | 'upgrading' | 'complete'

/** How long each upgrade step takes in the mock, which splits the upgrade evenly */
export const SCALE_UPGRADE_STEP_MS = GRADUATION_DURATION_MS / SCALE_UPGRADE_STEPS.length

/**
 * Where the selected project's upgrade to Scale is: its stage, the running step, and whether
 * the project is offline right now. Updates as the steps go by.
 *
 * `currentStep` is -1 while reviewing and past the last step once the upgrade is done. `stage` is
 * undefined when the project isn't upgrading.
 */
export function useScaleUpgradeProgress() {
  const { isReviewingUpgrade, isGraduating, isUpgradeComplete, graduationStartedAt } =
    useSelectedProjectType()
  const stage = getStage({ isReviewingUpgrade, isGraduating, isUpgradeComplete })
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (stage !== 'upgrading') return
    const interval = setInterval(() => setNow(Date.now()), TICK_MS)
    return () => clearInterval(interval)
  }, [stage])

  const currentStep = getCurrentStep({ stage, startedAt: graduationStartedAt, now })
  const isOffline = stage === 'upgrading' && !!SCALE_UPGRADE_STEPS[currentStep]?.isOffline

  return { stage, currentStep, isOffline }
}

function getStage({
  isReviewingUpgrade,
  isGraduating,
  isUpgradeComplete,
}: {
  isReviewingUpgrade: boolean
  isGraduating: boolean
  isUpgradeComplete: boolean
}): ScaleUpgradeStage | undefined {
  if (isUpgradeComplete) return 'complete'
  if (isGraduating) return 'upgrading'
  if (isReviewingUpgrade) return 'review'
  return undefined
}

function getCurrentStep({
  stage,
  startedAt,
  now,
}: {
  stage: ScaleUpgradeStage | undefined
  startedAt: number | undefined
  now: number
}) {
  if (stage === undefined || stage === 'review') return -1
  if (stage === 'complete' || startedAt === undefined) return SCALE_UPGRADE_STEPS.length
  return getUpgradeStepIndex({
    elapsedMs: now - startedAt,
    durationMs: GRADUATION_DURATION_MS,
    stepCount: SCALE_UPGRADE_STEPS.length,
  })
}
