import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Checkbox } from 'ui'
import ConfirmationModal from 'ui-patterns/Dialogs/ConfirmationModal'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { groupEnvVarsForDisconnect, type VercelEnvVarGroup } from './VercelIntegration.utils'
import { vercelConnectionEnvVarsQueryOptions } from '@/data/integrations/integrations-vercel-connection-env-vars-query'
import { pluralize } from '@/lib/helpers'

interface VercelDisconnectDialogProps {
  connectionId: string
  loading?: boolean
  /** Receives the ids to delete from Vercel. An empty list keeps every variable. */
  onConfirm: (envVarIds: string[]) => void
  onClose: () => void
}

function getGroupCheckedState(selectedInGroup: number, total: number) {
  if (selectedInGroup === 0) return false
  return selectedInGroup === total ? true : 'indeterminate'
}

/** Mount only while open so the selection starts empty every time. */
export const VercelDisconnectDialog = ({
  connectionId,
  loading,
  onConfirm,
  onClose,
}: VercelDisconnectDialogProps) => {
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set())

  const { data, isPending, isError } = useQuery(
    vercelConnectionEnvVarsQueryOptions({ connectionId })
  )
  const groups = useMemo(() => groupEnvVarsForDisconnect(data?.env_vars ?? []), [data])

  const selectedCount = selectedIds.size
  const confirmLabel =
    selectedCount === 0
      ? 'Disconnect'
      : `Disconnect and delete ${selectedCount} ${pluralize(selectedCount, 'variable')}`

  function setIds(ids: readonly string[], isSelected: boolean) {
    setSelectedIds((current) => {
      const next = new Set(current)
      for (const id of ids) {
        if (isSelected) next.add(id)
        else next.delete(id)
      }
      return next
    })
  }

  function renderGroup(group: VercelEnvVarGroup) {
    const groupIds = group.envVars.map((envVar) => envVar.id)
    const selectedInGroup = groupIds.filter((id) => selectedIds.has(id)).length
    return (
      <fieldset key={group.id} className="flex flex-col gap-y-2">
        <FormItemLayout
          isReactForm={false}
          layout="flex"
          id={`group-${group.id}`}
          label={`${group.label} (${groupIds.length})`}
          className="[&>div:first-child>button]:translate-y-0.5"
        >
          <Checkbox
            id={`group-${group.id}`}
            checked={getGroupCheckedState(selectedInGroup, groupIds.length)}
            onCheckedChange={(checked) => setIds(groupIds, checked === true)}
          />
        </FormItemLayout>
        <div className="flex flex-col gap-y-2 pl-6">
          {group.envVars.map((envVar) => (
            <FormItemLayout
              key={envVar.id}
              isReactForm={false}
              layout="flex"
              id={`env-var-${envVar.id}`}
              label={<span className="font-mono text-xs">{envVar.key}</span>}
              className="[&>div:first-child>button]:translate-y-0.5"
            >
              <Checkbox
                id={`env-var-${envVar.id}`}
                checked={selectedIds.has(envVar.id)}
                onCheckedChange={(checked) => setIds([envVar.id], checked === true)}
              />
            </FormItemLayout>
          ))}
        </div>
      </fieldset>
    )
  }

  function renderEnvVars() {
    if (isPending) return <GenericSkeletonLoader />
    if (isError) {
      return (
        <p className="text-sm text-foreground-light">
          Couldn&apos;t load the variables in Vercel. You can still disconnect. Existing variables
          stay in Vercel.
        </p>
      )
    }
    if (groups.length === 0) {
      return (
        <p className="text-sm text-foreground-light">
          No variables managed by Supabase were found in this Vercel project.
        </p>
      )
    }
    return (
      <div className="flex max-h-72 flex-col gap-y-4 overflow-y-auto">
        {groups.map(renderGroup)}
      </div>
    )
  }

  return (
    <ConfirmationModal
      visible
      variant="destructive"
      size="medium"
      loading={loading}
      title="Disconnect Vercel project"
      description="Supabase stops syncing environment variables to this Vercel project. Variables you select below are also deleted from Vercel. Variables you leave unselected stay in Vercel."
      confirmLabel={confirmLabel}
      confirmLabelLoading="Disconnecting"
      onCancel={onClose}
      onConfirm={() => onConfirm([...selectedIds])}
    >
      {renderEnvVars()}
    </ConfirmationModal>
  )
}
