import { useId } from 'react'
import { Button, Checkbox } from 'ui'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'

import {
  VERCEL_ENV_SYNC_KEY_GROUPS,
  VERCEL_ENV_SYNC_KEYS,
  VERCEL_PREFIXED_ENV_SYNC_KEYS,
} from './Integrations-Vercel.constants'
import { resolveEnvSyncKeyName } from './VercelIntegration.utils'
import type { VercelEnvSyncKey } from '@/data/integrations/integrations.types'

interface VercelEnvSyncKeysFieldProps {
  value: readonly VercelEnvSyncKey[]
  onChange: (value: VercelEnvSyncKey[]) => void
  /** When known, public keys show the name Vercel stores, e.g. `NEXT_PUBLIC_SUPABASE_URL`. */
  publicEnvVarPrefix?: string
  disabled?: boolean
}

export const VercelEnvSyncKeysField = ({
  value,
  onChange,
  publicEnvVarPrefix,
  disabled,
}: VercelEnvSyncKeysFieldProps) => {
  const idPrefix = useId()

  function handleToggle(key: VercelEnvSyncKey, isChecked: boolean) {
    onChange(
      VERCEL_ENV_SYNC_KEYS.filter((candidate) =>
        candidate === key ? isChecked : value.includes(candidate)
      )
    )
  }

  function getPublicKeyDescription() {
    if (publicEnvVarPrefix === undefined) return 'Uses your public environment variable prefix.'
    if (publicEnvVarPrefix === '') return 'Not synced while the public prefix is empty.'
    return undefined
  }

  return (
    <div className="flex flex-col gap-y-4">
      <div className="flex items-start justify-between gap-x-4">
        <div className="space-y-1">
          <h5 className="text-foreground">Environment variables to sync</h5>
          <p className="text-sm text-foreground-light">
            Vercel allows about 1,000 environment variables per project. Each selected variable is
            created once per environment and once per preview branch, so syncing fewer keeps you
            under the limit.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-x-2">
          <Button
            type="button"
            variant="outline"
            size="tiny"
            disabled={disabled || value.length === VERCEL_ENV_SYNC_KEYS.length}
            onClick={() => onChange([...VERCEL_ENV_SYNC_KEYS])}
          >
            Select all
          </Button>
          <Button
            type="button"
            variant="outline"
            size="tiny"
            disabled={disabled || value.length === 0}
            onClick={() => onChange([])}
          >
            Clear
          </Button>
        </div>
      </div>

      {VERCEL_ENV_SYNC_KEY_GROUPS.map((group) => (
        <fieldset key={group.id} className="flex flex-col gap-y-3">
          <legend className="mb-3 text-sm text-foreground">{group.label}</legend>
          {group.keys.map((key) => {
            const isPrefixed = VERCEL_PREFIXED_ENV_SYNC_KEYS.includes(key)
            const inputId = `${idPrefix}-${key}`
            return (
              <FormItemLayout
                key={key}
                isReactForm={false}
                layout="flex"
                id={inputId}
                label={
                  <span className="font-mono text-xs">
                    {isPrefixed && publicEnvVarPrefix
                      ? resolveEnvSyncKeyName(key, publicEnvVarPrefix)
                      : key}
                  </span>
                }
                description={isPrefixed ? getPublicKeyDescription() : undefined}
                className="[&>div:first-child>button]:translate-y-0.5"
              >
                <Checkbox
                  id={inputId}
                  disabled={disabled}
                  checked={value.includes(key)}
                  onCheckedChange={(checked) => handleToggle(key, checked === true)}
                />
              </FormItemLayout>
            )
          })}
        </fieldset>
      ))}
    </div>
  )
}
