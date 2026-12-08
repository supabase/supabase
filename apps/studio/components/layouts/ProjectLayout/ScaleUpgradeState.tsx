import { Navigate, useNavigate } from '@tanstack/react-router'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'
import { Button } from 'ui'
import { PageContainer } from 'ui-patterns/PageContainer'
import { PageHeader, PageHeaderAside, PageHeaderMeta } from 'ui-patterns/PageHeader'

import { ScaleUpgradeStepper } from './ScaleUpgradeStepper'
import {
  SCALE_UPGRADE_STEP_MS,
  useScaleUpgradeProgress,
  type ScaleUpgradeStage,
} from '@/components/interfaces/ProjectType/useScaleUpgradeProgress'
import { WorkingIllustration } from '@/components/ui/WorkingIllustration'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { SPARK_SIZE } from '@/lib/project-types/project-types'
import {
  closeUpgradeReview,
  dismissUpgradeComplete,
  startGraduation,
} from '@/state/spark-projects-mock'

const STAGE_TRANSITION = { duration: 0.3, ease: 'easeOut' } as const

const STAGE_HEADINGS: Record<ScaleUpgradeStage, { title: string; description: string }> = {
  review: {
    title: 'Upgrade size',
    description: 'Your data, files, users, API URL and API keys stay the same.',
  },
  upgrading: {
    title: 'Upgrading your project',
    description: 'You can leave this page. The upgrade carries on.',
  },
  complete: {
    title: 'Upgrade complete',
    description: 'Back online, with Realtime, Edge Functions and the rest of Supabase.',
  },
}

/**
 * A shared compute project's upgrade to its own instance, from reviewing what each step does to continuing into
 * the full Studio. It's the upgrade's own page, and while the upgrade runs it also stands in for
 * every project page but Home, since the project is offline and its pages are about to change.
 *
 * Three stages around one stepper: review and confirm, watch the steps run, then continue. Moving
 * between stages, the heading cross-fades and whatever belongs to one stage alone folds away.
 * With no upgrade under way, it sends the user to the project's home.
 */
export const ScaleUpgradeState = () => {
  const navigate = useNavigate()
  const { data: project } = useSelectedProjectQuery()
  const { stage, currentStep } = useScaleUpgradeProgress()

  if (project === undefined) return null
  if (stage === undefined) {
    return <Navigate to="/project/$ref" params={{ ref: project.ref }} replace />
  }

  const handleCancel = () => {
    closeUpgradeReview()
    navigate({ to: '/project/$ref/settings/general', params: { ref: project.ref } })
  }

  const handleContinue = () => {
    dismissUpgradeComplete(project.ref)
    navigate({ to: '/project/$ref', params: { ref: project.ref } })
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="w-full">
        <PageHeader size="small">
          <PageHeaderMeta>
            <StageHeading stage={stage} />
            <PageHeaderAside>
              <WorkingIllustration
                shape="Database"
                isWorking={stage === 'upgrading'}
                className="h-20 w-28 text-foreground-light"
              />
            </PageHeaderAside>
          </PageHeaderMeta>
        </PageHeader>
        <PageContainer size="small" className="pb-16 pt-8">
          <ScaleUpgradeStepper currentStep={currentStep} stepDurationMs={SCALE_UPGRADE_STEP_MS} />
          <AnimatePresence initial={false}>
            {stage === 'review' && (
              <StagePart key="review">
                <div className="flex items-center justify-between gap-x-4">
                  <p className="text-sm text-foreground-lighter">
                    {`You can't move back to ${SPARK_SIZE} afterward.`}
                  </p>
                  <div className="flex shrink-0 gap-x-2">
                    <Button onClick={handleCancel}>Cancel</Button>
                    <Button variant="primary" onClick={() => startGraduation(project.ref)}>
                      Start upgrade
                    </Button>
                  </div>
                </div>
              </StagePart>
            )}
            {stage === 'complete' && (
              <StagePart key="complete">
                <div className="flex justify-end">
                  <Button variant="primary" onClick={handleContinue}>
                    Continue
                  </Button>
                </div>
              </StagePart>
            )}
          </AnimatePresence>
        </PageContainer>
      </div>
    </MotionConfig>
  )
}

/** The stage's title and description, cross-fading as the stage changes */
const StageHeading = ({ stage }: { stage: ScaleUpgradeStage }) => {
  const heading = STAGE_HEADINGS[stage]
  return (
    <div role="status" className="grid min-w-0">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.div
          key={stage}
          className="col-start-1 row-start-1 flex flex-col gap-y-1"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={STAGE_TRANSITION}
        >
          <h1 className="heading-title text-foreground">{heading.title}</h1>
          <p className="heading-subSection text-foreground-light">{heading.description}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/** Content for one stage only. It unfolds as its stage begins and folds away as it ends */
const StagePart = ({ children }: { children: ReactNode }) => (
  <motion.div
    className="w-full overflow-hidden"
    initial={{ opacity: 0, height: 0 }}
    animate={{ opacity: 1, height: 'auto' }}
    exit={{ opacity: 0, height: 0 }}
    transition={STAGE_TRANSITION}
  >
    <div className="pt-6">{children}</div>
  </motion.div>
)
