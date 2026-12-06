import { useConsentState, useFeatureFlags } from 'common'
import { useEffect, useRef, useState } from 'react'

import { AgentPromptSection } from './AgentPromptSection'
import { ConnectSection } from './ConnectSection'
import { usePHFlag } from '@/hooks/ui/useFlag'
import { useTrack } from '@/lib/telemetry/track'

const EXPERIMENT_ID = 'homeAgentPrompt'

type Assignment = { variant: 'control' | 'test' | undefined }

export const HomeConnectExperiment = () => {
  const flagValue = usePHFlag<string | false>(EXPERIMENT_ID)
  const { hasFlagsForSignedInUser } = useFeatureFlags()
  const { hasAccepted: hasAcceptedAnalytics } = useConsentState()
  const track = useTrack()

  // Held for the life of the mount: a later flag refetch must not swap the arm the user already saw.
  const [assignment, setAssignment] = useState<Assignment | null>(null)
  if (assignment === null && hasFlagsForSignedInUser) {
    setAssignment({
      variant: flagValue === 'control' || flagValue === 'test' ? flagValue : undefined,
    })
  }

  const hasTrackedExposure = useRef(false)
  useEffect(() => {
    // Users outside the experiment see the connect tiles without an exposure, so the event only counts enrolled users
    if (!assignment?.variant || !hasAcceptedAnalytics) return
    if (hasTrackedExposure.current) return
    hasTrackedExposure.current = true
    track('home_agent_prompt_experiment_exposed', { variant: assignment.variant })
  }, [assignment, hasAcceptedAnalytics, track])

  if (!assignment) return null
  if (assignment.variant === 'test') return <AgentPromptSection />
  return <ConnectSection />
}
