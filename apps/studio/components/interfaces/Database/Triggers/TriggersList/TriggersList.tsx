import { safeSql } from '@supabase/pg-meta'
import { useQuery } from '@tanstack/react-query'
import { DatabaseZapIcon, SearchIcon, XIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Card, Table, TableBody, TableHead, TableHeader, TableRow } from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'
import { EmptyStatePresentational } from 'ui-patterns/EmptyStatePresentational'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { CreateTriggerButtons } from './CreateTriggerButtons'
import { TriggerList } from './TriggerList'
import { generateTriggerCreateSQL, type PostgresTrigger } from './TriggerList.utils'
import { useIsInlineEditorEnabled } from '@/components/interfaces/Account/Preferences/useDashboardSettings'
import { ProtectedSchemaWarning } from '@/components/interfaces/Database/ProtectedSchemaWarning'
import { TriggerSheet } from '@/components/interfaces/Database/Triggers/TriggerSheet'
import { ReportsSelectFilter } from '@/components/interfaces/Reports/v2/ReportsSelectFilter'
import { SIDEBAR_KEYS } from '@/components/layouts/ProjectLayout/LayoutSidebar/LayoutSidebarProvider'
import { AlertError } from '@/components/ui/AlertError'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { DocsButton } from '@/components/ui/DocsButton'
import { NoPermission } from '@/components/ui/NoPermission'
import { SchemaSelector } from '@/components/ui/SchemaSelector'
import { Shortcut } from '@/components/ui/Shortcut'
import { TextConfirmModal } from '@/components/ui/TextConfirmModalWrapper'
import { useDatabaseTriggerDeleteMutation } from '@/data/database-triggers/database-trigger-delete-mutation'
import { databaseTriggersQueryOptions } from '@/data/database-triggers/database-triggers-query'
import { useTablesQuery } from '@/data/tables/tables-query'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { useQuerySchemaState } from '@/hooks/misc/useSchemaQueryState'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useUrlSearchInput } from '@/hooks/misc/useUrlSearchInput'
import { useIsProtectedSchema, useProtectedSchemas } from '@/hooks/useProtectedSchemas'
import { DOCS_URL } from '@/lib/constants'
import { getWriteGrantToastMessage, useGrant } from '@/lib/grants'
import { onSearchInputEscape } from '@/lib/keyboard'
import { EMPTY_ARR } from '@/lib/void'
import { useEditorPanelStateSnapshot } from '@/state/editor-panel-state'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'
import { useSidebarManagerSnapshot } from '@/state/sidebar-manager-state'

const { useQueryStates } = createQueryHooks('/project/$ref/database/triggers/data')

export const TriggersList = () => {
  const { data: project } = useSelectedProjectQuery()
  const { openSidebar } = useSidebarManagerSnapshot()
  const { selectedSchema, setSelectedSchema } = useQuerySchemaState()

  const [
    {
      search: filterString = '',
      tables: tablesFilter = EMPTY_ARR,
      new: isCreatingTrigger,
      edit: triggerIdToEdit,
      duplicate: triggerIdToDuplicate,
      delete: triggerIdToDelete,
    },
    setTriggerQuery,
  ] = useQueryStates(['search', 'tables', 'new', 'edit', 'duplicate', 'delete'])
  const showCreateTriggerForm = isCreatingTrigger === true
  const setFilterString = (value: string) => {
    void setTriggerQuery({ search: value || undefined })
  }
  const [searchInput, setSearchInput] = useUrlSearchInput(filterString, setFilterString)

  const [schemaSelectorOpen, setSchemaSelectorOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const isInlineEditorEnabled = useIsInlineEditorEnabled()
  const {
    templates: editorPanelTemplates,
    setValue: setEditorPanelValue,
    setTemplates: setEditorPanelTemplates,
    setInitialPrompt: setEditorPanelInitialPrompt,
  } = useEditorPanelStateSnapshot()

  const { data: protectedSchemas } = useProtectedSchemas()
  const { isSchemaLocked } = useIsProtectedSchema({ schema: selectedSchema })

  const readGrant = useGrant(
    'POST /platform/pg-meta/{ref}/query',
    { projectRef: project?.ref },
    { variant: 'read' }
  )
  const writeGrant = useGrant(
    'POST /platform/pg-meta/{ref}/query',
    { projectRef: project?.ref },
    { variant: 'write' }
  )

  const { data = [] } = useTablesQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
    schema: selectedSchema,
  })
  const hasTables =
    data.filter((a) => !protectedSchemas.find((s) => s.name === a.schema)).length > 0

  const {
    data: triggers = [],
    error,
    isPending: isLoadingTriggers,
    isSuccess,
    isError,
  } = useQuery(
    databaseTriggersQueryOptions({
      projectRef: project?.ref,
      connectionString: project?.connectionString,
      grant: readGrant.grant,
    })
  )
  const isPending =
    readGrant.status === 'loading' || (readGrant.status === 'granted' && isLoadingTriggers)

  const canCreateTriggers = writeGrant.status === 'granted'

  const triggerToEdit = triggers?.find((fn) => fn.id.toString() === triggerIdToEdit)
  const triggerToDuplicate = triggers?.find((fn) => fn.id.toString() === triggerIdToDuplicate)
  const triggerToDelete = triggers?.find((fn) => fn.id.toString() === triggerIdToDelete)

  const {
    mutate: deleteDatabaseTrigger,
    isPending: isDeletingTrigger,
    isSuccess: isSuccessDelete,
  } = useDatabaseTriggerDeleteMutation({
    onSuccess: (_, variables) => {
      toast.success(`Successfully removed ${variables.trigger.name}`)
      void setTriggerQuery({ delete: undefined })
    },
  })

  const createTrigger = () => {
    if (isInlineEditorEnabled) {
      void setTriggerQuery({ duplicate: undefined })
      setEditorPanelInitialPrompt('Create a new database trigger that...')
      setEditorPanelValue(
        safeSql`create trigger trigger_name
after insert or update or delete on table_name
for each row
execute function function_name();`
      )
      if (editorPanelTemplates.length > 0) {
        setEditorPanelTemplates([])
      }
      openSidebar(SIDEBAR_KEYS.EDITOR_PANEL)
    } else {
      void setTriggerQuery({ duplicate: undefined, new: true }, { history: 'push' })
    }
  }

  const editTrigger = (trigger: PostgresTrigger) => {
    if (isInlineEditorEnabled) {
      void setTriggerQuery({ duplicate: undefined })
      setEditorPanelValue(generateTriggerCreateSQL(trigger))
      setEditorPanelTemplates([])
      openSidebar(SIDEBAR_KEYS.EDITOR_PANEL)
    } else {
      void setTriggerQuery({ duplicate: undefined, edit: trigger.id.toString() })
    }
  }

  const duplicateTrigger = (trigger: PostgresTrigger) => {
    if (isInlineEditorEnabled) {
      const dupTrigger = {
        ...trigger,
        name: `${trigger.name}_duplicate`,
      }
      setEditorPanelValue(generateTriggerCreateSQL(dupTrigger))
      setEditorPanelTemplates([])
      openSidebar(SIDEBAR_KEYS.EDITOR_PANEL)
    } else {
      void setTriggerQuery({ duplicate: trigger.id.toString() })
    }
  }

  const onDeleteTrigger = () => {
    if (!project) return console.error('Project is required')
    if (!triggerToDelete) return console.error('Trigger ID is required')
    if (!writeGrant.grant) {
      return toast.error(getWriteGrantToastMessage(writeGrant.status, 'delete', 'triggers'))
    }

    deleteDatabaseTrigger({
      grant: writeGrant.grant,
      projectRef: project.ref,
      connectionString: project.connectionString,
      trigger: triggerToDelete,
    })
  }

  const schemaTriggers = triggers.filter((x) => x.schema === selectedSchema)
  const tables = Array.from(new Set(schemaTriggers.map((x) => x.table))).sort()

  const canAddTriggers = canCreateTriggers && !isSchemaLocked && hasTables

  useShortcut(
    SHORTCUT_IDS.LIST_PAGE_FOCUS_SEARCH,
    () => {
      searchInputRef.current?.focus()
      searchInputRef.current?.select()
    },
    { label: 'Search triggers' }
  )

  useShortcut(
    SHORTCUT_IDS.LIST_PAGE_NEW_ITEM,
    () => {
      createTrigger()
    },
    { enabled: canAddTriggers, label: 'Create new trigger' }
  )

  const hasFiltersApplied = filterString.length > 0 || tablesFilter.length > 0

  const resetFilters = () => {
    void setTriggerQuery({ search: undefined, tables: undefined })
  }

  useShortcut(SHORTCUT_IDS.LIST_PAGE_RESET_FILTERS, resetFilters)

  useEffect(() => {
    if (isSuccess && !!triggerIdToEdit && !triggerToEdit) {
      toast('Trigger not found')
      void setTriggerQuery({ edit: undefined })
    }
  }, [isSuccess, triggerIdToEdit, triggerToEdit, setTriggerQuery])

  useEffect(() => {
    if (isSuccess && !!triggerIdToDuplicate && !triggerToDuplicate) {
      toast('Trigger not found')
      void setTriggerQuery({ duplicate: undefined })
    }
  }, [isSuccess, triggerIdToDuplicate, triggerToDuplicate, setTriggerQuery])

  useEffect(() => {
    if (isSuccess && !!triggerIdToDelete && !triggerToDelete && !isSuccessDelete) {
      toast('Trigger not found')
      void setTriggerQuery({ delete: undefined })
    }
  }, [isSuccess, triggerIdToDelete, triggerToDelete, isSuccessDelete, setTriggerQuery])

  if (readGrant.status === 'denied') {
    return <NoPermission resourceText="view database triggers" />
  }

  if (readGrant.status === 'error') {
    return (
      <AlertError error={readGrant.error} subject="Failed to check database triggers permissions" />
    )
  }

  if (isPending) {
    return <GenericSkeletonLoader />
  }

  if (isError) {
    return <AlertError error={error} subject="Failed to retrieve database triggers" />
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 flex-wrap">
          <div className="flex flex-col lg:flex-row lg:items-center gap-2 flex-wrap">
            <Shortcut
              id={SHORTCUT_IDS.LIST_PAGE_FOCUS_SCHEMA}
              onTrigger={() => setSchemaSelectorOpen(true)}
              side="bottom"
              tooltipOpen={schemaSelectorOpen ? false : undefined}
            >
              <SchemaSelector
                className="w-full lg:w-[180px]"
                size="tiny"
                showError={false}
                selectedSchemaName={selectedSchema}
                onSelectSchema={setSelectedSchema}
                open={schemaSelectorOpen}
                onOpenChange={setSchemaSelectorOpen}
              />
            </Shortcut>
            <Input
              containerClassName="w-full lg:w-52"
              ref={searchInputRef}
              size="tiny"
              placeholder="Search for a trigger"
              value={searchInput}
              icon={<SearchIcon />}
              onChange={(e) => setSearchInput(e.target.value)}
              onClear={() => setSearchInput('')}
              onKeyDown={onSearchInputEscape(searchInput, setSearchInput)}
            />
            <ReportsSelectFilter
              label="Table"
              options={tables.map((type) => ({ label: type, value: type }))}
              value={tablesFilter}
              onChange={(values) =>
                void setTriggerQuery({ tables: values.length > 0 ? values : undefined })
              }
              showSearch
            />
            {hasFiltersApplied && (
              <ButtonTooltip
                variant="text"
                className="px-1"
                icon={<XIcon />}
                onClick={resetFilters}
                aria-label="Reset filters"
                // Tooltip repeats the label; screen readers would read it twice
                aria-describedby={undefined}
                tooltip={{ content: { side: 'bottom', text: 'Reset filters' } }}
              />
            )}
          </div>
          <div className="flex items-center gap-2">
            <DocsButton href={`${DOCS_URL}/guides/database/postgres/triggers`} />
            {!isSchemaLocked && (
              <CreateTriggerButtons
                hasTables={hasTables}
                canCreateTriggers={canCreateTriggers}
                selectedSchema={selectedSchema}
                onCreateTrigger={createTrigger}
                showPlusIcon={true}
              />
            )}
          </div>
        </div>

        {isSchemaLocked && <ProtectedSchemaWarning schema={selectedSchema} entity="triggers" />}

        {!isSchemaLocked && (schemaTriggers ?? []).length === 0 ? (
          <EmptyStatePresentational
            icon={DatabaseZapIcon}
            title="Add your first trigger"
            description="Make your database reactive. Send updates in realtime, call edge functions, or validate data as it comes in."
          >
            <CreateTriggerButtons
              hasTables={hasTables}
              canCreateTriggers={canCreateTriggers}
              selectedSchema={selectedSchema}
              onCreateTrigger={createTrigger}
              showPlusIcon={false}
              buttonType="default"
            />
          </EmptyStatePresentational>
        ) : (
          <div className="w-full overflow-hidden overflow-x-auto">
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead key="name">Name</TableHead>
                    <TableHead key="table">Table</TableHead>
                    <TableHead key="function">Function</TableHead>
                    <TableHead key="events">Events</TableHead>
                    <TableHead key="orientation">Orientation</TableHead>
                    <TableHead key="enabled" className="w-20">
                      Enabled
                    </TableHead>
                    <TableHead key="buttons" className="w-1/12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TriggerList
                    editTrigger={editTrigger}
                    duplicateTrigger={duplicateTrigger}
                    deleteTrigger={(trigger) =>
                      void setTriggerQuery({ delete: trigger.id.toString() })
                    }
                  />
                </TableBody>
              </Table>
            </Card>
          </div>
        )}
      </div>

      <TriggerSheet
        selectedTrigger={triggerToEdit || triggerToDuplicate}
        open={showCreateTriggerForm || !!triggerToEdit || !!triggerToDuplicate}
        onClose={() => {
          void setTriggerQuery(
            { new: undefined, edit: undefined, duplicate: undefined },
            { history: 'push' }
          )
        }}
        isDuplicatingTrigger={!!triggerToDuplicate}
      />

      <TextConfirmModal
        variant="destructive"
        visible={!!triggerToDelete}
        onCancel={() => void setTriggerQuery({ delete: undefined })}
        onConfirm={() => onDeleteTrigger()}
        title="Delete this trigger"
        loading={isDeletingTrigger}
        confirmLabel={`Delete trigger ${triggerToDelete?.name}`}
        confirmPlaceholder="Type in name of trigger"
        confirmString={triggerToDelete?.name ?? ''}
        text={
          <>
            This will delete your trigger called{' '}
            <span className="text-foreground">{triggerToDelete?.name}</span> of schema{' '}
            <span className="text-foreground">{triggerToDelete?.schema}</span>
          </>
        }
        alert={{
          title: 'You cannot recover this trigger once deleted.',
        }}
      />
    </>
  )
}
