import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useParams } from 'common'
import { GlobeIcon, LayersIcon, MoreVerticalIcon } from 'lucide-react'
import { type CSSProperties } from 'react'
import {
  Badge,
  Button,
  cn,
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TreeViewItemVariant,
} from 'ui'

import { EntityActionMenuItems } from './EntityActionMenuItems'
import { getEntityActions, isTableLikeEntity } from './EntityActions.utils'
import { useEntityActionHandlers } from './useEntityActionHandlers'
import { useUrlTableFilters } from '@/components/grid/hooks/useTableFilter'
import { getTableEditorSearchParams } from '@/components/grid/SupabaseGrid.utils'
import { getEntityLintDetails } from '@/components/interfaces/TableGridEditor/TableEntity.utils'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { EntityTypeIcon } from '@/components/ui/EntityTypeIcon'
import { InlineLink } from '@/components/ui/InlineLink'
import { ENTITY_TYPE } from '@/data/entity-types/entity-type-constants'
import { Entity } from '@/data/entity-types/entity-types-infinite-query'
import { partitionCountQueryOptions } from '@/data/entity-types/partition-count-query'
import { useProjectLintsQuery } from '@/data/lint/lint-query'
import type {
  TableApiAccessData,
  TableApiAccessMap,
} from '@/data/privileges/table-api-access-query'
import { useTableRowsCountQuery } from '@/data/table-rows/table-rows-count-query'
import { useQuerySchemaState } from '@/hooks/misc/useSchemaQueryState'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { pluralize } from '@/lib/helpers'
import {
  useRoleImpersonationStateSnapshot,
  type RoleImpersonationState,
} from '@/state/role-impersonation-state'
import { createTabId, useTabsStateSnapshot } from '@/state/tabs'

export interface EntityListItemProps {
  id: number | string
  projectRef: string
  item: Entity
  isLocked: boolean
  isActive?: boolean
  style?: CSSProperties
  onExportCLI: (id: number) => void
  apiAccessMap?: TableApiAccessMap
  onViewPartitions?: (id: number) => void
}

export const EntityListItem = ({
  id,
  projectRef,
  item: entity,
  isLocked,
  isActive: _isActive,
  style,
  onExportCLI,
  apiAccessMap,
  onViewPartitions,
}: EntityListItemProps) => {
  const { data: project } = useSelectedProjectQuery()
  const { selectedSchema } = useQuerySchemaState()

  const tabId = createTabId(entity.type, { id: entity.id })
  const tabs = useTabsStateSnapshot()
  const isPreview = tabs.previewTabId === tabId

  const isActive = Number(id) === entity.id
  const isChildPartition = entity.is_partition && entity.type !== ENTITY_TYPE.PARTITIONED_TABLE
  const canEdit = !isLocked
  const canViewPartitions = entity.type === ENTITY_TYPE.PARTITIONED_TABLE
  const canShowOptionsDropdown = canEdit || canViewPartitions

  const filters = useUrlTableFilters(entity.id)
  const roleImpersonationState = useRoleImpersonationStateSnapshot()
  const { data: countData } = useTableRowsCountQuery(
    {
      projectRef,
      tableId: entity.id,
      filters,
      enforceExactCount: false,
      roleImpersonationState: roleImpersonationState as RoleImpersonationState,
    },
    {
      enabled: isTableLikeEntity(entity) && isActive && filters !== undefined,
    }
  )
  const rowCount = countData?.count

  const { data: partitionCount } = useQuery({
    ...partitionCountQueryOptions({
      projectRef: project?.ref,
      connectionString: project?.connectionString,
      id: entity.id,
    }),
    enabled: entity.type === ENTITY_TYPE.PARTITIONED_TABLE && !!project?.ref,
  })

  const { data: lints = [] } = useProjectLintsQuery({
    projectRef: project?.ref,
  })

  const tableHasRlsDisabledLint: boolean = getEntityLintDetails(
    entity.name,
    'rls_disabled_in_public',
    ['ERROR'],
    lints,
    entity.schema
  ).hasLint

  const tableHasRlsEnabledNoPolicyLint: boolean = getEntityLintDetails(
    entity.name,
    'rls_enabled_no_policy',
    ['ERROR', 'WARN', 'INFO'],
    lints,
    entity.schema
  ).hasLint

  const viewHasLints: boolean = getEntityLintDetails(
    entity.name,
    'security_definer_view',
    ['ERROR', 'WARN'],
    lints,
    entity.schema
  ).hasLint

  const materializedViewHasLints: boolean = getEntityLintDetails(
    entity.name,
    'materialized_view_in_api',
    ['ERROR', 'WARN'],
    lints,
    entity.schema
  ).hasLint

  const foreignTableHasLints: boolean = getEntityLintDetails(
    entity.name,
    'foreign_table_in_api',
    ['ERROR', 'WARN'],
    lints,
    entity.schema
  ).hasLint

  const isInSelectedSchema = entity.schema === selectedSchema
  // The map is keyed by name within the selected schema, so it can't describe other schemas
  const apiAccessData = isInSelectedSchema ? apiAccessMap?.[entity.name] : undefined

  const formatTooltipText = (entityType: string) => {
    const text =
      Object.entries(ENTITY_TYPE)
        .find(([, value]) => value === entityType)?.[0]
        ?.toLowerCase()
        ?.split('_')
        ?.join(' ') || ''
    // Return sentence case (capitalize first letter only)
    return text.charAt(0).toUpperCase() + text.slice(1)
  }

  const actionGroups = getEntityActions({ entity, projectRef, isLocked })
  const { onSelectAction, modals } = useEntityActionHandlers({
    entity,
    projectRef,
    rowCount,
    onExportCLI,
    onViewPartitions,
  })

  return (
    <>
      <ContextMenu modal={false}>
        <ContextMenuTrigger asChild>
          <Link
            to="/project/$ref/editor/$id"
            params={{ ref: projectRef, id: String(entity.id) }}
            search={getTableEditorSearchParams({
              projectRef,
              tableId: entity.id,
              schema: entity.schema,
            })}
            title={entity.name}
            style={style}
            role="button"
            tabIndex={0}
            aria-label={`View ${entity.name}`}
            className={cn(
              TreeViewItemVariant({
                isSelected: isActive && !isPreview,
                isPreview,
              }),
              'pl-4 pr-1 group'
            )}
            onDoubleClick={(e) => {
              e.preventDefault()
              const tabId = createTabId(entity.type, { id: entity.id })
              tabs.makeTabPermanent(tabId)
            }}
          >
            <>
              {isActive && <div className="absolute left-0 h-full w-0.5 bg-foreground" />}
              <Tooltip disableHoverableContent={true}>
                <TooltipTrigger className="min-w-4">
                  <EntityTypeIcon
                    type={entity.type}
                    isPartition={isChildPartition}
                    isActive={isActive}
                  />
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  {isChildPartition ? 'Partition' : formatTooltipText(entity.type)}
                </TooltipContent>
              </Tooltip>
              <div
                className={cn(
                  'truncate overflow-hidden text-ellipsis whitespace-nowrap flex items-center gap-2 relative w-full',
                  isActive && 'text-foreground'
                )}
              >
                <span
                  className={cn(
                    isActive
                      ? 'text-foreground'
                      : 'text-foreground-light group-hover:text-foreground',
                    'text-sm transition truncate'
                  )}
                >
                  {!isInSelectedSchema && (
                    <span className="text-foreground-muted">{entity.schema}.</span>
                  )}
                  {entity.name}
                </span>
                <div className="flex items-center gap-x-1">
                  <EntityTooltipTrigger
                    entity={entity}
                    tableHasRlsDisabledLint={tableHasRlsDisabledLint}
                    tableHasRlsEnabledNoPolicyLint={tableHasRlsEnabledNoPolicyLint}
                    viewHasLints={viewHasLints}
                    materializedViewHasLints={materializedViewHasLints}
                    foreignTableHasLints={foreignTableHasLints}
                    apiAccessData={apiAccessData}
                  />
                  {entity.type === ENTITY_TYPE.PARTITIONED_TABLE && !!partitionCount && (
                    <ButtonTooltip
                      variant="text"
                      className="h-6 py-0 px-1 space-x-1 text-foreground-lighter"
                      aria-label={`View ${partitionCount} ${pluralize(partitionCount, 'partition')}`}
                      iconRight={<LayersIcon />}
                      tooltip={{
                        content: {
                          side: 'bottom',
                          text: `View ${partitionCount} ${pluralize(partitionCount, 'partition')}`,
                        },
                      }}
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        onViewPartitions?.(entity.id)
                      }}
                    >
                      {partitionCount}
                    </ButtonTooltip>
                  )}
                </div>
              </div>

              {canShowOptionsDropdown && (
                <DropdownMenu>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <DropdownMenuTrigger
                        asChild
                        className={cn(
                          isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
                          'transition-all text-foreground-lighter text-transparent',
                          'group-hover:text-foreground data-open:text-foreground'
                        )}
                      >
                        <Button
                          variant="text"
                          className="w-6 h-6"
                          icon={<MoreVerticalIcon size={14} strokeWidth={2} />}
                          onClick={(e) => e.preventDefault()}
                          aria-label={`More options for ${entity.name}`}
                        />
                      </DropdownMenuTrigger>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">More options</TooltipContent>
                  </Tooltip>

                  <DropdownMenuContent
                    side="bottom"
                    align="start"
                    className="w-52"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <EntityActionMenuItems
                      variant="dropdown"
                      groups={actionGroups}
                      onSelectAction={onSelectAction}
                    />
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </>
          </Link>
        </ContextMenuTrigger>
        <ContextMenuContent className="w-52" onCloseAutoFocus={(e) => e.stopPropagation()}>
          <EntityActionMenuItems
            variant="context"
            groups={actionGroups}
            onSelectAction={onSelectAction}
          />
        </ContextMenuContent>
      </ContextMenu>
      {modals}
    </>
  )
}

const EntityTooltipTrigger = ({
  entity,
  tableHasRlsDisabledLint,
  tableHasRlsEnabledNoPolicyLint,
  viewHasLints,
  materializedViewHasLints,
  foreignTableHasLints,
  apiAccessData,
}: {
  entity: Entity
  tableHasRlsDisabledLint: boolean
  tableHasRlsEnabledNoPolicyLint: boolean
  viewHasLints: boolean
  materializedViewHasLints: boolean
  foreignTableHasLints: boolean
  apiAccessData?: TableApiAccessData
}) => {
  const { ref } = useParams()

  let tooltipContent = null
  const accessWarning = 'Data is publicly accessible via API'
  const learnMoreCTA = (
    <InlineLink
      href={`/project/${ref}/editor/${entity.id}?schema=${entity.schema}&showWarning=true`}
    >
      Learn more
    </InlineLink>
  )

  switch (entity.type) {
    case ENTITY_TYPE.TABLE:
      if (tableHasRlsDisabledLint) {
        tooltipContent = (
          <>
            This table can be accessed by anyone via the Data API as RLS is disabled. {learnMoreCTA}
            .
          </>
        )
      }
      break
    case ENTITY_TYPE.PARTITIONED_TABLE:
      // The RLS lint doesn't report partitioned tables, so derive it from the table itself
      if (!entity.rls_enabled && apiAccessData?.apiAccessType === 'access') {
        tooltipContent = (
          <>
            This table can be accessed by anyone via the Data API as RLS is disabled. {learnMoreCTA}
            .
          </>
        )
      }
      break
    case ENTITY_TYPE.VIEW:
      if (viewHasLints) {
        tooltipContent = (
          <>
            {accessWarning} as this is a Security definer view. {learnMoreCTA}.
          </>
        )
      }
      break
    case ENTITY_TYPE.MATERIALIZED_VIEW:
      if (materializedViewHasLints) {
        tooltipContent = (
          <>
            {accessWarning} as materialized view is accessible via API. {learnMoreCTA}.
          </>
        )
      }
      break
    case ENTITY_TYPE.FOREIGN_TABLE:
      if (foreignTableHasLints) {
        tooltipContent = (
          <>
            {accessWarning} as RLS is not enforced on foreign tables. {learnMoreCTA}.
          </>
        )
      }
      break
    default:
      break
  }

  if (tooltipContent) {
    return (
      <Tooltip>
        <TooltipTrigger className="shrink-0">
          <Badge variant="destructive">Unrestricted</Badge>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-52">
          {tooltipContent}
        </TooltipContent>
      </Tooltip>
    )
  }

  const isRlsEnabledNoPolicies =
    (entity.type === ENTITY_TYPE.TABLE || entity.type === ENTITY_TYPE.PARTITIONED_TABLE) &&
    apiAccessData?.apiAccessType === 'access' &&
    tableHasRlsEnabledNoPolicyLint
  if (isRlsEnabledNoPolicies) {
    return (
      <Tooltip>
        <TooltipTrigger className="shrink-0" aria-label="Table exposed via Data API">
          <GlobeIcon size={14} strokeWidth={1} className="text-foreground-lighter" />
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-52">
          This table can be accessed via the Data API but no RLS policies exist so no data will be
          returned
        </TooltipContent>
      </Tooltip>
    )
  }

  const isApiExposedWithRlsAndPolicies =
    apiAccessData?.apiAccessType === 'access' && !tableHasRlsEnabledNoPolicyLint
  if (isApiExposedWithRlsAndPolicies) {
    return (
      <Tooltip>
        <TooltipTrigger className="shrink-0" aria-label="Table exposed via Data API">
          <GlobeIcon size={14} strokeWidth={1} className="text-foreground-lighter" />
        </TooltipTrigger>
        <TooltipContent side="right">This table can be accessed via the Data API</TooltipContent>
      </Tooltip>
    )
  }

  return null
}
