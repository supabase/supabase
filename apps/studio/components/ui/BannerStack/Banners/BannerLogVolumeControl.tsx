import { Link } from '@tanstack/react-router'
import { LOCAL_STORAGE_KEYS } from 'common'
import { useParams } from 'common/hooks'
import { MousePointer2Icon } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Badge, Button, cn } from 'ui'

import { BannerCard } from '../BannerCard'
import { BANNER_ID, useBannerStack } from '../BannerStackProvider'
import { getPreviewLogStatusClassName } from './BannerLogVolumeControl.utils'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { useTrack } from '@/lib/telemetry/track'

/** Labels mirror the real control in project settings so the preview reads as the same choice */
const PREVIEW_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'errors_only', label: 'Errors Only' },
] as const

type PreviewLog = {
  id: string
  status: number
  method: string
  pathname: string
}

const ALL_PREVIEW_LOGS: PreviewLog[] = [
  { id: 'log-1', status: 200, method: 'GET', pathname: '/rest/v1/products' },
  { id: 'log-2', status: 500, method: 'POST', pathname: '/functions/v1/pay' },
  { id: 'log-3', status: 200, method: 'POST', pathname: '/auth/v1/token' },
  { id: 'log-4', status: 401, method: 'GET', pathname: '/rest/v1/orders' },
  { id: 'log-5', status: 503, method: 'PUT', pathname: '/storage/v1/upload' },
]

/** What survives the switch: the successes drop out, these keep their ids and stay put */
const FILTERED_PREVIEW_LOGS = ALL_PREVIEW_LOGS.filter((log) => log.status >= 400)

/** Streamed in from the top once the list has shrunk, newest first */
const INCOMING_PREVIEW_LOGS: PreviewLog[] = [
  { id: 'log-6', status: 500, method: 'PATCH', pathname: '/rest/v1/invoices' },
  { id: 'log-7', status: 429, method: 'POST', pathname: '/auth/v1/signup' },
]

const REFILLED_PREVIEW_LOGS = [...INCOMING_PREVIEW_LOGS, ...FILTERED_PREVIEW_LOGS]

const getPreviewLogsForStep = (step: number) => {
  if (step < 2) return ALL_PREVIEW_LOGS
  if (step === 2) return FILTERED_PREVIEW_LOGS
  return REFILLED_PREVIEW_LOGS
}

/** 0-1 all logs, 2 the click drops the successes, 3 new errors stream in, 4 holds the result */
const STEP_COUNT = 5
const STEP_DURATION_MS = 1000
/** Control row height (h-6) plus the gap between rows (gap-y-1), in px */
const ROW_OFFSET = 28

const LogVolumeControlPreview = () => {
  const reduceMotion = useReducedMotion()
  const [step, setStep] = useState(0)

  // The cursor leads the selection by one step, so the click reads as the cause
  const isPointerOnErrors = step >= 1
  const isClicking = step === 2
  const isFiltered = reduceMotion || step >= 2
  const logs = reduceMotion ? REFILLED_PREVIEW_LOGS : getPreviewLogsForStep(step)

  useEffect(() => {
    if (reduceMotion) return
    const interval = setInterval(() => setStep((prev) => (prev + 1) % STEP_COUNT), STEP_DURATION_MS)
    return () => clearInterval(interval)
  }, [reduceMotion])

  return (
    <div aria-hidden="true" className="w-full">
      {/* Fixed height for 5 rows, anchored to the bottom: shrinking opens the gap the new rows drop into */}
      <div className="pb-4">
        <ol className="flex h-24 flex-col justify-end gap-y-1">
          <AnimatePresence initial={false} mode="popLayout">
            {logs.map((log) => (
              <motion.li
                key={log.id}
                layout
                initial={reduceMotion ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: 8 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className={cn(
                  'flex h-4 items-center gap-x-2 font-mono text-xs leading-none tracking-tight',
                  getPreviewLogStatusClassName(log.status)
                )}
              >
                <span className="shrink-0">{log.status}</span>
                <span className="shrink-0">{log.method}</span>
                <span className="min-w-0 truncate">{log.pathname}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      </div>

      <div className="relative -mt-2 mx-1 flex flex-col gap-y-1 rounded-md border bg-surface-200 p-2 shadow-lg">
        {PREVIEW_OPTIONS.map((option) => {
          const isSelected = isFiltered === (option.value === 'errors_only')
          return (
            <div
              key={option.value}
              className={cn(
                'flex h-6 items-center gap-x-2 rounded-sm border px-2 text-xs transition-colors',
                isSelected ? 'border-foreground-muted bg-surface-300' : 'border-default'
              )}
            >
              <span
                className={cn(
                  'flex size-2.5 shrink-0 items-center justify-center rounded-full border transition-colors',
                  isSelected ? 'border-foreground' : 'border-foreground-muted'
                )}
              >
                <motion.span
                  className="size-1 rounded-full bg-foreground"
                  initial={false}
                  animate={{ scale: isSelected ? 1 : 0 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.15 }}
                />
              </span>
              <span className={isSelected ? 'text-foreground' : 'text-foreground-lighter'}>
                {option.label}
              </span>
            </div>
          )
        })}

        {!reduceMotion && (
          <motion.div
            className="absolute left-6 top-4 text-foreground"
            initial={false}
            animate={{ y: isPointerOnErrors ? ROW_OFFSET : 0, scale: isClicking ? 0.8 : 1 }}
            transition={{
              y: { type: 'spring', stiffness: 260, damping: 24 },
              scale: { duration: 0.15 },
            }}
          >
            <MousePointer2Icon size={12} className="fill-foreground" />
          </motion.div>
        )}
      </div>
    </div>
  )
}

export const BannerLogVolumeControl = () => {
  const { ref } = useParams()
  const track = useTrack()
  const { dismissBanner } = useBannerStack()
  const [, setIsDismissed] = useLocalStorageQuery(
    LOCAL_STORAGE_KEYS.LOG_VOLUME_CONTROL_BANNER_DISMISSED(ref ?? ''),
    false
  )

  const handleDismiss = () => {
    setIsDismissed(true)
    dismissBanner(BANNER_ID.LOG_VOLUME_CONTROL)
  }

  return (
    <BannerCard
      onDismiss={() => {
        handleDismiss()
        track('log_volume_control_banner_dismiss_button_clicked')
      }}
    >
      <div className="flex flex-col gap-y-4">
        <div className="flex flex-col gap-y-2 items-start w-full pt-4">
          <LogVolumeControlPreview />
        </div>
        <div className="flex flex-col gap-y-1 mb-2">
          <Badge variant="warning" className="self-start">
            Private Beta
          </Badge>
          <p className="text-sm font-medium">Too much log noise?</p>
          <p className="text-xs text-foreground-lighter text-balance">
            Keep only errors in your logs to cut down ingest and costs.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            size="tiny"
            asChild
            onClick={() => {
              handleDismiss()
              track('log_volume_control_banner_cta_button_clicked')
            }}
          >
            <Link
              to="/project/$ref/settings/general"
              params={{ ref: ref ?? '_' }}
              hash="logs"
              aria-label="Open log volume control in project settings"
            >
              Control log volume
            </Link>
          </Button>
        </div>
      </div>
    </BannerCard>
  )
}
