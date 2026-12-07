import { useId } from 'react'
import { Switch } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import { ENV_SYNC_TARGET_OPTIONS } from './Integrations-Vercel.constants'
import { InlineLink } from '@/components/ui/InlineLink'
import type { EnvironmentTargets } from '@/data/integrations/integrations.types'

interface VercelEnvSyncTargetsFieldProps {
  value: EnvironmentTargets[]
  onChange: (value: EnvironmentTargets[]) => void
  projectRef?: string
  disabled?: boolean
}

export const VercelEnvSyncTargetsField = ({
  value,
  onChange,
  projectRef,
  disabled,
}: VercelEnvSyncTargetsFieldProps) => {
  const idPrefix = useId()
  const isSyncingNonProdEnvs = value.includes('preview') || value.includes('development')

  function handleToggle(target: EnvironmentTargets, checked: boolean) {
    onChange(checked ? [...value, target] : value.filter((selected) => selected !== target))
  }

  return (
    <div className="flex flex-col gap-y-4">
      <div className="flex flex-col gap-y-1">
        <h5 className="text-foreground">Sync environment variables to Vercel</h5>
        <p className="text-sm text-foreground-light">
          Choose which Vercel environments receive this project&apos;s{' '}
          <span className="text-foreground">production</span> credentials. Most projects only need{' '}
          <code>production</code>.
        </p>
      </div>

      {ENV_SYNC_TARGET_OPTIONS.map(({ value: target, label }) => {
        const switchId = `${idPrefix}-${target}`
        return (
          <div key={target} className="flex items-center justify-between gap-x-4">
            <div className="flex flex-col">
              <label htmlFor={switchId} className="text-sm text-foreground">
                {label}
              </label>
              <p className="text-sm text-foreground-light">
                Syncs to the Vercel <code>{target}</code> env.
              </p>
            </div>
            <Switch
              id={switchId}
              aria-label={`Sync to Vercel ${target} environment`}
              disabled={disabled}
              checked={value.includes(target)}
              onCheckedChange={(checked: boolean) => handleToggle(target, checked)}
            />
          </div>
        )
      })}

      {isSyncingNonProdEnvs && (
        <Admonition type="warning" title="These environments will use production credentials">
          <p>
            Preview and Development sync your production credentials, including the service role key
            and database password, to those Vercel environments.
          </p>
          <p>
            To give preview deployments their own isolated credentials, use{' '}
            {projectRef ? (
              <InlineLink href={`/project/${projectRef}/branches`}>Branching</InlineLink>
            ) : (
              <span>Branching</span>
            )}{' '}
            <span>instead.</span>
          </p>
        </Admonition>
      )}
    </div>
  )
}
