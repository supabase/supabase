import { useParams } from 'common'

import { EnvRow } from '../common/EnvRow'
import { SecretEnvRow } from '../common/SecretRow'
import {
  SERVER_ENV_VARS,
  useConnectServerEnv,
} from '@/components/interfaces/ConnectSheet/useConnectServerEnv'
import { useTrackConnectCopy } from '@/components/interfaces/ConnectSheet/useTrackConnectCopy'
import { ApiKeysAccessNote } from '@/components/ui/ApiKeysAccessNote'
import CopyButton from '@/components/ui/CopyButton'
import { InlineLink } from '@/components/ui/InlineLink'

function ServerEnvContent() {
  const { ref } = useParams()
  const { apiUrl, publishableKey, jwksUrl, secret, buildEnv, canReadAPIKeys, apiKeysGrant } =
    useConnectServerEnv()
  const trackCopy = useTrackConnectCopy({ mode: 'server' })

  return (
    <div className="flex flex-col gap-y-2">
      <div className="overflow-hidden rounded-lg border bg-surface-75">
        <div className="flex items-center justify-between border-b bg-surface-100 py-2 pl-4 pr-2">
          <span className="font-mono text-xs text-foreground-light">.env</span>
          <CopyButton
            variant="default"
            size="tiny"
            copyLabel="Copy all"
            asyncText={buildEnv}
            aria-label="Copy all variables"
            disabled={!canReadAPIKeys}
            onCopied={() => trackCopy('Environment variables')}
          />
        </div>
        <div className="divide-y">
          <EnvRow name={SERVER_ENV_VARS.url} value={apiUrl}>
            <CopyButton
              variant="default"
              size="tiny"
              iconOnly
              aria-label="Copy project URL"
              text={apiUrl}
              onCopied={() => trackCopy('Project URL')}
            />
          </EnvRow>
          <EnvRow name={SERVER_ENV_VARS.publishableKey} value={publishableKey}>
            <CopyButton
              variant="default"
              size="tiny"
              iconOnly
              aria-label="Copy publishable key"
              text={publishableKey}
              disabled={!canReadAPIKeys}
              onCopied={() => trackCopy('Publishable key')}
            />
          </EnvRow>
          <SecretEnvRow secret={secret} />
          <EnvRow name={SERVER_ENV_VARS.jwksUrl} value={jwksUrl}>
            <CopyButton
              variant="default"
              size="tiny"
              iconOnly
              aria-label="Copy JWKS URL"
              text={jwksUrl}
              onCopied={() => trackCopy('JWKS URL')}
            />
          </EnvRow>
        </div>
      </div>

      <ApiKeysAccessNote
        grant={apiKeysGrant}
        fallback="You can find your keys in API Keys settings."
      />

      <p className="text-sm text-foreground-lighter">
        On Edge Functions these are injected automatically. For other runtimes, copy the values
        above
        {ref ? (
          <>
            . Manage keys in{' '}
            <InlineLink href={`/project/${ref}/settings/api-keys`}>API Keys settings</InlineLink>.
          </>
        ) : (
          <span>.</span>
        )}
      </p>
    </div>
  )
}

export default ServerEnvContent
