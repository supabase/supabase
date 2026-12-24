import { useQuery } from '@tanstack/react-query'
import { LOCAL_STORAGE_KEYS, useConsentState, useFeatureFlags } from 'common'
import dayjs from 'dayjs'
import { XIcon } from 'lucide-react'
import { useEffect } from 'react'
import { Button, Tooltip, TooltipContent, TooltipTrigger } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import { buildConnectPrompt } from './SqlEditorConnectPrompt.utils'
import CopyButton from '@/components/ui/CopyButton'
import { apiKeysQueryOptions, getKeys } from '@/data/api-keys/api-keys-query'
import { useProjectApiUrl } from '@/data/config/project-endpoint-query'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { usePHFlag } from '@/hooks/ui/useFlag'
import { useGrant } from '@/lib/grants'
import { useTrack } from '@/lib/telemetry/track'

const EXPERIMENT_ID = 'sqlEditorConnectPrompt'
const NEW_PROJECT_DAYS = 10

// The Results tab unmounts on every run, so a per-mount guard would send one exposure per run.
const exposedProjectRefs = new Set<string>()

type SqlEditorConnectPromptProps = {
  tables: readonly string[]
}

export const SqlEditorConnectPrompt = ({ tables }: SqlEditorConnectPromptProps) => {
  const projectRef = useProjectRef()
  const { data: project } = useSelectedProjectQuery()
  const flagValue = usePHFlag<string | false>(EXPERIMENT_ID)
  const { hasFlagsForSignedInUser } = useFeatureFlags()
  const { hasAccepted: hasAcceptedAnalytics } = useConsentState()
  const track = useTrack()

  const [isDismissed, setIsDismissed] = useLocalStorageQuery(
    LOCAL_STORAGE_KEYS.SQL_EDITOR_CONNECT_PROMPT_DISMISSED(projectRef),
    false
  )

  const variant =
    hasFlagsForSignedInUser && (flagValue === 'control' || flagValue === 'test') ? flagValue : null

  const isNewProject =
    !!project && dayjs(project.inserted_at).isAfter(dayjs().subtract(NEW_PROJECT_DAYS, 'day'))
  const canLoadProjectDetails = isNewProject && variant !== null && hasAcceptedAnalytics

  const { data: projectUrl } = useProjectApiUrl({ projectRef }, { enabled: canLoadProjectDetails })
  const apiKeysGrant = useGrant('GET /v1/projects/{ref}/api-keys', { projectRef })
  const { data: apiKeys } = useQuery(
    apiKeysQueryOptions({ projectRef, grant: apiKeysGrant.grant }, { select: getKeys })
  )
  const publishableKey = apiKeys?.publishableKey?.api_key ?? apiKeys?.anonKey?.api_key

  // Both arms need the same conditions, or the exposed groups stop being comparable.
  const isEligible = canLoadProjectDetails && !!projectUrl && !!publishableKey

  useEffect(() => {
    if (!isEligible || variant === null || exposedProjectRefs.has(projectRef)) return
    exposedProjectRefs.add(projectRef)
    track('sql_editor_connect_prompt_experiment_exposed', { variant })
  }, [isEligible, variant, projectRef, track])

  if (!isEligible || variant !== 'test' || isDismissed) return null

  const prompt = buildConnectPrompt({
    projectName: project.name,
    projectUrl,
    publishableKey,
    tables,
  })

  return (
    <div className="shrink-0 px-4 py-3">
      <Admonition showIcon={false} type="note" className="relative mb-0">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="text"
              size="tiny"
              className="absolute top-2 right-2 px-1"
              icon={<XIcon />}
              aria-label="Dismiss"
              // Tooltip repeats the label; screen readers would read it twice
              aria-describedby={undefined}
              onClick={() => setIsDismissed(true)}
            />
          </TooltipTrigger>
          <TooltipContent side="bottom">Dismiss</TooltipContent>
        </Tooltip>
        <p className="text-sm">Connect your app to your new tables</p>
        <p className="text-sm text-foreground-light">
          Copy a prompt for your AI coding tool. It includes your project URL, publishable key, and
          the tables you just created: <code>{tables.join(', ')}</code>.
        </p>
        <CopyButton
          size="tiny"
          className="mt-2"
          text={prompt}
          copyLabel="Copy prompt"
          onCopied={() => track('sql_editor_connect_prompt_copied')}
        />
      </Admonition>
    </div>
  )
}
