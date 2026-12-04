import { CheckIcon, Loader2Icon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import type { CSSProperties } from 'react'
import { Card, cn } from 'ui'
import { InfoTooltip } from 'ui-patterns/info-tooltip'

import { DEDICATED_UPGRADE_STEPS } from '@/components/interfaces/ProjectType/UpgradeProjectDialog.utils'

type StepStatus = 'done' | 'current' | 'pending'

const STRIPES: CSSProperties = {
  backgroundImage: 'repeating-linear-gradient(135deg, currentColor 0 2px, transparent 2px 5px)',
}

function getStepStatus(index: number, currentStep: number): StepStatus {
  if (index < currentStep) return 'done'
  if (index === currentStep) return 'current'
  return 'pending'
}

/**
 * The upgrade's steps as rows in a card: the step and how long it takes on the left, and whether
 * the project is online during it on the right, with what's down in a tooltip.
 *
 * A bar down each row's left edge fills in the foreground color while its step runs, then turns
 * green once it's done. The step's number becomes a spinner while it runs and a green check once
 * it's done. Offline steps have a striped bar, so the downtime reads at a glance.
 */
export const DedicatedUpgradeStepper = ({
  currentStep,
  stepDurationMs,
}: {
  /** -1 before the upgrade starts, past the last step once it's done */
  currentStep: number
  /** How long each step takes, so its bar fills over that time */
  stepDurationMs: number
}) => (
  <Card className="w-full">
    <ol className="divide-y">
      {DEDICATED_UPGRADE_STEPS.map((step, index) => {
        const status = getStepStatus(index, currentStep)
        return (
          <li
            key={step.label}
            aria-current={status === 'current' ? 'step' : undefined}
            className="flex"
          >
            <span
              aria-hidden
              className={cn(
                'relative w-1 shrink-0 overflow-hidden',
                step.isOffline ? 'text-warning/40' : 'bg-surface-300'
              )}
              style={step.isOffline ? STRIPES : undefined}
            >
              <BarFill status={status} durationMs={stepDurationMs} />
            </span>
            <div className="flex flex-1 items-start justify-between gap-x-4 px-4 py-3 text-sm">
              <span className="flex items-start gap-x-1 text-foreground">
                <StepNumber status={status} number={index + 1} />
                {step.label}
                <span className="ml-1 text-foreground-lighter">{`~${step.estimateMinutes} min`}</span>
                {status === 'done' && <span className="sr-only">(done)</span>}
              </span>
              <span
                className={cn(
                  'flex shrink-0 items-center gap-x-1.5',
                  step.isOffline ? 'text-warning' : 'text-foreground-lighter'
                )}
              >
                <span>{step.isOffline ? 'Project offline' : 'Project online'}</span>
                <InfoTooltip
                  side="left"
                  className="max-w-64"
                  label={`What happens during ${step.label}`}
                >
                  {step.detail}
                </InfoTooltip>
              </span>
            </div>
          </li>
        )
      })}
    </ol>
  </Card>
)

/** Fills top to bottom while its step runs, then turns green once the step is done */
const BarFill = ({ status, durationMs }: { status: StepStatus; durationMs: number }) => (
  <motion.span
    className={cn(
      'absolute inset-x-0 top-0 transition-colors duration-300',
      status === 'done' ? 'bg-brand-500' : 'bg-foreground'
    )}
    initial={{ height: '0%' }}
    animate={{ height: status === 'pending' ? '0%' : '100%' }}
    transition={
      status === 'current'
        ? { duration: durationMs / 1000, ease: 'linear' }
        : { duration: 0.3, ease: 'easeOut' }
    }
  />
)

/** The step's number, a spinner while the step runs, then a check once it's done */
const StepNumber = ({ status, number }: { status: StepStatus; number: number }) => (
  <span className="flex h-lh w-4 shrink-0 items-center" aria-hidden>
    <AnimatePresence initial={false} mode="popLayout">
      <motion.span
        key={status}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.5 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      >
        {status === 'done' && <CheckIcon size={14} strokeWidth={2.5} className="text-brand" />}
        {status === 'current' && (
          <Loader2Icon size={14} className="animate-spin text-foreground-light" />
        )}
        {status === 'pending' && <span>{`${number}.`}</span>}
      </motion.span>
    </AnimatePresence>
  </span>
)
