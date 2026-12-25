import { useQuery } from '@tanstack/react-query'
import { LOCAL_STORAGE_KEYS, useConsentState, useFeatureFlags } from 'common'
import dayjs from 'dayjs'
import { XIcon } from 'lucide-react'
import { useEffect } from 'react'
import { Admonition } from 'ui-patterns/Admonition'

import { buildConnectPrompt } from './SqlEditorConnectPrompt.utils'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import CopyButton from '@/components/ui/CopyButton'
import { apiKeysQueryOptions, getKeys } from '@/data/api-keys/api-keys-query'
import { useProjectApiUrl } from '@/data/config/project-endpoint-query'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { useIsSchemaExposed } from '@/hooks/misc/useIsSchemaExposed'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { usePHFlag } from '@/hooks/ui/useFlag'
import { useGrant } from '@/lib/grants'
import { useTrack } from '@/lib/telemetry/track'

const EXPERIMENT_ID = 'sqlEditorConnectPrompt'
const NEW_PROJECT_DAYS = 10
const MAX_SHOWN_TABLES = 3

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

  const [isDismissed, setIsDismissed, { isSuccess: isDismissalLoaded }] = useLocalStorageQuery(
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
    apiKeysQueryOptions(
      { projectRef, grant: apiKeysGrant.grant },
      { select: getKeys, enabled: canLoadProjectDetails }
    )
  )
  const publishableKey = apiKeys?.publishableKey?.api_key ?? apiKeys?.anonKey?.api_key
  const { data: isPublicSchemaExposed } = useIsSchemaExposed(
    { projectRef, schemaName: 'public' },
    { enabled: canLoadProjectDetails }
  )

  // Both arms need the same conditions, or the exposed groups stop being comparable.
  const isEligible =
    canLoadProjectDetails && !!projectUrl && !!publishableKey && isPublicSchemaExposed === true

  useEffect(() => {
    if (!isEligible || variant === null || exposedProjectRefs.has(projectRef)) return
    exposedProjectRefs.add(projectRef)
    track('sql_editor_connect_prompt_experiment_exposed', { variant })
  }, [isEligible, variant, projectRef, track])

  if (!isEligible || variant !== 'test' || !isDismissalLoaded || isDismissed) return null

  const prompt = buildConnectPrompt({ projectUrl, publishableKey, tables })

  const shownTables = tables.slice(0, MAX_SHOWN_TABLES).join(', ')
  const hiddenTableCount = tables.length - MAX_SHOWN_TABLES
  const tableSummary =
    hiddenTableCount > 0 ? `${shownTables} and ${hiddenTableCount} more` : shownTables

  return (
    <div className="shrink-0 px-4 py-3">
      <Admonition
        showIcon={false}
        type="note"
        className="relative mb-0"
        title="Connect your app to your new tables"
        description={`Copy a prompt for your AI coding tool. It includes your project URL, publishable key, and the tables you just created: ${tableSummary}.`}
        childProps={{ title: { className: 'pr-8' } }}
        actions={
          <CopyButton
            size="tiny"
            text={prompt}
            copyLabel="Copy prompt"
            onCopied={() => track('sql_editor_connect_prompt_copied')}
          />
        }
      >
        <ButtonTooltip
          variant="text"
          size="tiny"
          className="absolute top-2 right-2 px-1"
          icon={<XIcon />}
          aria-label="Dismiss"
          // Tooltip repeats the label; screen readers would read it twice
          aria-describedby={undefined}
          tooltip={{ content: { side: 'bottom', text: 'Dismiss' } }}
          onClick={() => setIsDismissed(true)}
        />
      </Admonition>
    </div>
  )
}
