import { Link } from '@tanstack/react-router'
import { useParams } from 'common'
import type { ReactNode } from 'react'
import { Button } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import { COLLATION_DOCS_URL } from '@/components/interfaces/Database/Collation/Collation.constants'
import { useIsCollationUpgradeUxEnabled } from '@/components/interfaces/Database/Collation/useIsCollationUpgradeUxEnabled'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { InlineLink } from '@/components/ui/InlineLink'
import {
  ProjectUpgradeEligibilityValidationError,
  ProjectUpgradeEligibilityWarning,
} from '@/data/config/project-upgrade-eligibility-query'
import { DOCS_URL } from '@/lib/constants'
import { pluralize } from '@/lib/helpers'

export const ReadReplicasWarning = ({ latestPgVersion }: { latestPgVersion: string }) => {
  const { ref } = useParams()

  return (
    <Admonition
      type="note"
      title="A newer version of Postgres is available"
      description={
        <>
          Resolve these issues before upgrading to Postgres {latestPgVersion}.{' '}
          <InlineLink href={`${DOCS_URL}/guides/platform/upgrading`}>Learn more</InlineLink>
        </>
      }
    >
      <div role="list" className="mt-3 border-t border-border-muted">
        <div role="listitem" className="flex items-center justify-between gap-3 pt-3 pb-1">
          <div className="flex flex-col gap-y-0.5 flex-1 min-w-0">
            <span className="text-sm text-foreground">Read replicas</span>
            <span className="text-foreground-light text-sm">Remove all read replicas.</span>
          </div>
          <Button size="tiny" className="shrink-0" asChild>
            <Link
              to="/project/$ref/settings/infrastructure"
              params={{ ref: ref ?? '_' }}
              hash="read-replicas"
            >
              Manage
            </Link>
          </Button>
        </div>
      </div>
    </Admonition>
  )
}

const getValidationErrorTitle = (error: ProjectUpgradeEligibilityValidationError): string => {
  switch (error.type) {
    case 'objects_depending_on_pg_cron':
      return (error.dependents ?? []).join(', ') || 'Objects depending on pg_cron'
    case 'indexes_referencing_ll_to_earth':
      return `${error.schema_name}.${error.index_name}`
    case 'function_using_obsolete_lang':
      return `${error.schema_name}.${error.function_name}`
    case 'unsupported_extension':
      return error.extension_name
    case 'unsupported_fdw_handler':
      return error.fdw_name
    case 'unlogged_table_with_persistent_sequence':
      return `${error.schema_name}.${error.table_name}`
    case 'user_defined_objects_in_internal_schemas':
      return `${error.schema_name}.${error.obj_name}`
    case 'active_replication_slot':
      return error.slot_name
    case 'table_using_reg_type':
    case 'table_using_aclitem_type':
      return `${error.schema_name}.${error.table_name}`
    case 'project_hibernating':
      return 'Project is hibernating'
    case 'x86_architecture':
      return 'Project is running on x86 architecture'
  }
}

const getValidationErrorDescription = (error: ProjectUpgradeEligibilityValidationError): string => {
  switch (error.type) {
    case 'objects_depending_on_pg_cron':
      return 'Remove objects that depend on pg_cron.'
    case 'indexes_referencing_ll_to_earth':
      return `Drop or recreate the index on table ${error.schema_name}.${error.table_name} that references ll_to_earth().`
    case 'function_using_obsolete_lang':
      return `Update the function to use a supported language instead of ${error.lang_name}.`
    case 'unsupported_extension':
      return 'Remove the unsupported extension.'
    case 'unsupported_fdw_handler':
      return `Update or remove the FDW using the obsolete handler ${error.fdw_handler_name}.`
    case 'unlogged_table_with_persistent_sequence':
      return `Convert the sequence ${error.sequence_name} to unlogged or convert the table to logged.`
    case 'user_defined_objects_in_internal_schemas':
      return `Move the ${error.obj_type} to your own schema.`
    case 'active_replication_slot':
      return 'Drop the active replication slot.'
    case 'table_using_reg_type':
    case 'table_using_aclitem_type':
      return `Change the type of column ${error.column_name}, which uses the unsupported type ${error.type_name}.`
    case 'project_hibernating':
      return 'The project is currently hibernating and will wake on next supported request.'
    case 'x86_architecture':
      return 'The project is running on x86 architecture and cannot be upgraded.'
  }
}

const ValidationErrorItem = ({ error }: { error: ProjectUpgradeEligibilityValidationError }) => {
  const { ref: projectRef } = useParams()
  const title = getValidationErrorTitle(error)
  const description = getValidationErrorDescription(error)

  const getManageLink = (): string | null => {
    const encode = encodeURIComponent
    switch (error.type) {
      case 'function_using_obsolete_lang':
        return `/project/${projectRef}/database/functions?schema=${encode(error.schema_name)}&search=${encode(error.function_name)}`
      case 'unsupported_extension':
        return `/project/${projectRef}/database/extensions?filter=${encode(error.extension_name)}`
      case 'indexes_referencing_ll_to_earth':
        return `/project/${projectRef}/database/indexes?schema=${encode(error.schema_name)}&search=${encode(error.index_name)}`
      case 'table_using_reg_type':
      case 'table_using_aclitem_type':
      case 'unlogged_table_with_persistent_sequence':
        return `/project/${projectRef}/database/tables?schema=${encode(error.schema_name)}&search=${encode(error.table_name)}`
      case 'user_defined_objects_in_internal_schemas':
        if (error.obj_type === 'function') {
          return `/project/${projectRef}/database/functions?schema=${encode(error.schema_name)}&search=${encode(error.obj_name)}`
        }
        if (error.obj_type === 'table') {
          return `/project/${projectRef}/database/tables?schema=${encode(error.schema_name)}&search=${encode(error.obj_name)}`
        }
        return null
      case 'active_replication_slot':
        return null
      case 'unsupported_fdw_handler':
        return `/project/${projectRef}/integrations`
      case 'objects_depending_on_pg_cron':
        return null
      default:
        return null
    }
  }

  const manageLink = getManageLink()

  return (
    <div role="listitem" className="flex items-center justify-between gap-3 py-3 last:pb-1">
      <div className="flex flex-col gap-y-0.5 flex-1 min-w-0">
        <span className="truncate text-sm text-foreground">{title}</span>
        <span className="text-foreground-light text-sm">{description}</span>
      </div>
      {manageLink && (
        <Button size="tiny" asChild>
          <DynamicLink href={manageLink}>Manage</DynamicLink>
        </Button>
      )}
    </div>
  )
}

const isEtlReplicationSlot = (error: ProjectUpgradeEligibilityValidationError) =>
  error.type === 'active_replication_slot' && error.slot_name.startsWith('supabase_etl_')

const isEtlApplySlot = (error: ProjectUpgradeEligibilityValidationError) =>
  error.type === 'active_replication_slot' && error.slot_name.startsWith('supabase_etl_apply')

const PipelinesValidationErrorItem = ({ pipelineCount }: { pipelineCount: number }) => {
  const { ref: projectRef } = useParams()
  const description =
    pipelineCount > 0
      ? `Stop ${pipelineCount} active ${pluralize(pipelineCount, 'pipeline')}.`
      : 'Stop all active pipelines.'

  return (
    <div role="listitem" className="flex items-center justify-between gap-3 py-3 last:pb-1">
      <div className="flex flex-col gap-y-0.5 flex-1 min-w-0">
        <span className="text-sm text-foreground">Pipelines</span>
        <span className="text-foreground-light text-sm">{description}</span>
      </div>
      <Button size="tiny" className="shrink-0" asChild>
        <Link to="/project/$ref/database/pipelines" params={{ ref: projectRef ?? '_' }}>
          Manage
        </Link>
      </Button>
    </div>
  )
}

export const ValidationErrorsWarning = ({
  validationErrors,
  targetPgVersion,
}: {
  targetPgVersion?: string
  validationErrors: readonly ProjectUpgradeEligibilityValidationError[]
}) => {
  if (validationErrors.length === 0) return null

  // Pipelines create several replication slots; surface them as a single issue, counting
  // pipelines via their apply slot (one per pipeline)
  const hasEtlSlots = validationErrors.some(isEtlReplicationSlot)
  const pipelineCount = validationErrors.filter(isEtlApplySlot).length
  const otherErrors = validationErrors.filter((error) => !isEtlReplicationSlot(error))

  return (
    <Admonition
      type="note"
      title={
        targetPgVersion ? 'A newer version of Postgres is available' : 'Project upgrade blocked'
      }
      description={
        <>
          {targetPgVersion
            ? `Resolve these issues before upgrading to Postgres ${targetPgVersion}.`
            : 'Resolve these issues before upgrading.'}{' '}
          <InlineLink href={`${DOCS_URL}/guides/platform/upgrading`}>Learn more</InlineLink>
        </>
      }
    >
      <div
        role="list"
        className="mt-3 flex flex-col divide-y divide-border-muted border-t border-border-muted"
      >
        {otherErrors.map((error, idx) => (
          <ValidationErrorItem key={`${error.type}-${idx}`} error={error} />
        ))}
        {hasEtlSlots && <PipelinesValidationErrorItem pipelineCount={pipelineCount} />}
      </div>
    </Admonition>
  )
}

const COLLATION_WARNING_TITLE = 'Text sorting rules will change'
const COLLATION_WARNING_DESCRIPTION =
  'This upgrade changes how Postgres sorts and compares text (collation). Supabase will try to rebuild affected indexes automatically. If some indexes still need attention, review them in General settings after the upgrade.'

// The API can return warning types this bundle doesn't know about yet, regardless of the
// generated types, so each helper below needs a default case.
const getWarningTitle = (
  warning: ProjectUpgradeEligibilityWarning,
  isCollationUxEnabled: boolean
): string => {
  switch (warning.type) {
    case 'pg_graphql_introspection_change':
      return 'GraphQL introspection will be disabled by default after upgrade'
    case 'ltree_reindex_required':
      return 'ltree indexes must be reindexed after this upgrade'
    case 'operator_estimator_gate':
      return 'Custom operators may need attention after this upgrade'
    case 'btree_gist_nan_reindex':
      return 'btree_gist indexes on float columns must be reindexed after this upgrade'
    case 'collation_reindex_required':
      if (isCollationUxEnabled) return COLLATION_WARNING_TITLE
    // falls through
    default:
      return 'Review the upgrade notes before upgrading'
  }
}

const getWarningDescription = (
  warning: ProjectUpgradeEligibilityWarning,
  isCollationUxEnabled: boolean
): ReactNode => {
  switch (warning.type) {
    case 'pg_graphql_introspection_change':
      return (
        <>
          After upgrading, queries to <code>__schema</code> and <code>__type</code> will return an
          error unless introspection is explicitly re-enabled on the schema. Regular data queries
          are not affected.
        </>
      )
    case 'ltree_reindex_required':
      return (
        <>
          After upgrading, ltree indexes on this database can return incomplete results until they
          are rebuilt. Run <code>REINDEX INDEX CONCURRENTLY</code> on the affected indexes to
          rebuild them without downtime.
        </>
      )
    case 'operator_estimator_gate':
      return 'After upgrading, recreating an operator that references a non-built-in selectivity estimator (for example during a restore or branch) requires superuser and may fail. Most projects are not affected.'
    case 'btree_gist_nan_reindex':
      return (
        <>
          After upgrading, btree_gist indexes on float columns can return wrong results for rows
          containing NaN until they are rebuilt. If those columns may contain NaN values, run{' '}
          <code>REINDEX INDEX CONCURRENTLY</code> on the affected indexes to rebuild them without
          downtime.
        </>
      )
    case 'collation_reindex_required':
      if (isCollationUxEnabled) return COLLATION_WARNING_DESCRIPTION
    // falls through
    default:
      return 'This upgrade may affect your project. Review the notes before continuing.'
  }
}

const getWarningLink = (
  warning: ProjectUpgradeEligibilityWarning,
  isCollationUxEnabled: boolean
): string => {
  switch (warning.type) {
    case 'pg_graphql_introspection_change':
      return `${DOCS_URL}/guides/platform/upgrading#upgrading-to-pg_graphql-160`
    case 'ltree_reindex_required':
      return `${DOCS_URL}/guides/platform/upgrading#ltree-indexes-require-reindexing-after-upgrade`
    case 'operator_estimator_gate':
      return `${DOCS_URL}/guides/platform/upgrading#custom-operator-selectivity-estimators`
    case 'btree_gist_nan_reindex':
      return `${DOCS_URL}/guides/platform/upgrading#btree_gist-indexes-on-float-columns-require-reindexing-after-upgrade`
    case 'collation_reindex_required':
      if (isCollationUxEnabled) return COLLATION_DOCS_URL
    // falls through
    default:
      return `${DOCS_URL}/guides/platform/upgrading#specific-upgrade-notes`
  }
}

export const ValidationWarningsAdmonition = ({
  warnings,
}: {
  warnings: readonly ProjectUpgradeEligibilityWarning[]
}) => {
  const isCollationUxEnabled = useIsCollationUpgradeUxEnabled()

  const notices = new Map<string, ProjectUpgradeEligibilityWarning>()
  for (const warning of warnings) {
    if (warning.type === 'collation_reindex_required' && !isCollationUxEnabled) continue
    notices.set(getWarningLink(warning, isCollationUxEnabled), warning)
  }

  if (notices.size === 0) return null

  return (
    <section aria-label="Upgrade notes" className="flex flex-col gap-4">
      {Array.from(notices, ([href, warning]) => (
        <div key={href} className="flex flex-col gap-1">
          <h3 className="text-sm font-medium">{getWarningTitle(warning, isCollationUxEnabled)}</h3>
          <p className="text-sm text-foreground-light">
            {getWarningDescription(warning, isCollationUxEnabled)}{' '}
            <InlineLink href={href}>Learn more</InlineLink>
          </p>
        </div>
      ))}
    </section>
  )
}
