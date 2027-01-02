import { safeSql } from '@supabase/pg-meta'
import { useQuery } from '@tanstack/react-query'
import { DatabaseIcon, PlusIcon, SearchIcon, XIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import {
  AiIconAnimation,
  Button,
  Card,
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'
import { EmptyStatePresentational } from 'ui-patterns/EmptyStatePresentational'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { ProtectedSchemaWarning } from '../../ProtectedSchemaWarning'
import { FunctionList } from './FunctionList'
import { useIsInlineEditorEnabled } from '@/components/interfaces/Account/Preferences/useDashboardSettings'
import { CreateFunction } from '@/components/interfaces/Database/Functions/CreateFunction'
import { ReportsSelectFilter } from '@/components/interfaces/Reports/v2/ReportsSelectFilter'
import { SIDEBAR_KEYS } from '@/components/layouts/ProjectLayout/LayoutSidebar/LayoutSidebarProvider'
import { AlertError } from '@/components/ui/AlertError'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { NoPermission } from '@/components/ui/NoPermission'
import { SchemaSelector } from '@/components/ui/SchemaSelector'
import { Shortcut } from '@/components/ui/Shortcut'
import { TextConfirmModal } from '@/components/ui/TextConfirmModalWrapper'
import { useDatabaseFunctionDeleteMutation } from '@/data/database-functions/database-functions-delete-mutation'
import type { SavedDatabaseFunction } from '@/data/database-functions/database-functions-query'
import { databaseFunctionsQueryOptions } from '@/data/database-functions/database-functions-query'
import { useSchemasQuery } from '@/data/database/schemas-query'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { useQuerySchemaState } from '@/hooks/misc/useSchemaQueryState'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useUrlSearchInput } from '@/hooks/misc/useUrlSearchInput'
import { useIsProtectedSchema } from '@/hooks/useProtectedSchemas'
import { getWriteGrantToastMessage, getWriteGrantTooltip, useGrant } from '@/lib/grants'
import { onSearchInputEscape } from '@/lib/keyboard'
import { EMPTY_ARR } from '@/lib/void'
import { useAiAssistantStateSnapshot } from '@/state/ai-assistant-state'
import { useEditorPanelStateSnapshot } from '@/state/editor-panel-state'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'
import { useSidebarManagerSnapshot } from '@/state/sidebar-manager-state'

const createFunctionSnippet = safeSql`create function function_name()
returns void
language plpgsql
as $$
begin
  -- Write your function logic here
end;
$$;`

const { useQueryStates } = createQueryHooks('/project/$ref/database/functions')

export const FunctionsList = () => {
  const { data: project } = useSelectedProjectQuery()
  const aiSnap = useAiAssistantStateSnapshot()
  const { openSidebar } = useSidebarManagerSnapshot()
  const { selectedSchema, setSelectedSchema } = useQuerySchemaState()
  const isInlineEditorEnabled = useIsInlineEditorEnabled()
  const [
    {
      search: filterString = '',
      return_type: returnTypeFilter = EMPTY_ARR,
      security: securityFilter = EMPTY_ARR,
      new: isCreatingFunction,
      edit: functionIdToEdit,
      duplicate: functionIdToDuplicate,
      delete: functionIdToDelete,
    },
    setFunctionQuery,
  ] = useQueryStates(['search', 'return_type', 'security', 'new', 'edit', 'duplicate', 'delete'])
  const showCreateFunctionForm = isCreatingFunction === true
  const {
    setValue: setEditorPanelValue,
    setTemplates: setEditorPanelTemplates,
    setInitialPrompt: setEditorPanelInitialPrompt,
  } = useEditorPanelStateSnapshot()

  const createFunction = () => {
    if (isInlineEditorEnabled) {
      void setFunctionQuery({ duplicate: undefined })
      setEditorPanelInitialPrompt('Create a new database function that...')
      setEditorPanelValue(createFunctionSnippet)
      setEditorPanelTemplates([])
      openSidebar(SIDEBAR_KEYS.EDITOR_PANEL)
    } else {
      void setFunctionQuery({ duplicate: undefined, new: true }, { history: 'push' })
    }
  }

  const duplicateFunction = (fn: SavedDatabaseFunction) => {
    if (isInlineEditorEnabled) {
      const dupFn = {
        ...fn,
        name: `${fn.name}_duplicate`,
      }
      setEditorPanelInitialPrompt('Create new database function that...')
      setEditorPanelValue(dupFn.complete_statement)
      setEditorPanelTemplates([])
      openSidebar(SIDEBAR_KEYS.EDITOR_PANEL)
    } else {
      void setFunctionQuery({ duplicate: fn.id.toString() })
    }
  }

  const editFunction = (fn: SavedDatabaseFunction) => {
    if (isInlineEditorEnabled) {
      void setFunctionQuery({ duplicate: undefined })
      setEditorPanelValue(fn.complete_statement)
      setEditorPanelTemplates([])
      openSidebar(SIDEBAR_KEYS.EDITOR_PANEL)
    } else {
      void setFunctionQuery({ duplicate: undefined, edit: fn.id.toString() })
    }
  }

  const setFilterString = (value: string) => {
    void setFunctionQuery({ search: value || undefined })
  }
  const [searchInput, setSearchInput] = useUrlSearchInput(filterString, setFilterString)

  const [schemaSelectorOpen, setSchemaSelectorOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)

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

  const canCreateFunctions = writeGrant.status === 'granted'
  const { isSchemaLocked } = useIsProtectedSchema({ schema: selectedSchema })

  useShortcut(
    SHORTCUT_IDS.LIST_PAGE_FOCUS_SEARCH,
    () => {
      searchInputRef.current?.focus()
      searchInputRef.current?.select()
    },
    { label: 'Search functions' }
  )

  const hasFiltersApplied =
    filterString.length > 0 || returnTypeFilter.length > 0 || securityFilter.length > 0

  const resetFilters = () => {
    void setFunctionQuery({ search: undefined, return_type: undefined, security: undefined })
  }

  useShortcut(SHORTCUT_IDS.LIST_PAGE_RESET_FILTERS, resetFilters)

  // [Joshen] This is to preload the data for the Schema Selector
  useSchemasQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
  })

  const {
    data: functions = [],
    error,
    isPending: isLoadingFunctions,
    isError,
    isSuccess,
  } = useQuery(
    databaseFunctionsQueryOptions({
      projectRef: project?.ref,
      connectionString: project?.connectionString,
      schema: selectedSchema,
      grant: readGrant.grant,
    })
  )
  const isLoading =
    readGrant.status === 'loading' || (readGrant.status === 'granted' && isLoadingFunctions)

  // Get unique return types from functions in the selected schema
  const schemaFunctions = functions.filter((fn) => fn.schema === selectedSchema)
  const uniqueReturnTypes = Array.from(new Set(schemaFunctions.map((fn) => fn.return_type)))
    .filter(Boolean)
    .sort()

  // Get security options based on what exists in the selected schema
  const hasDefiner = schemaFunctions.some((fn) => fn.security_definer)
  const hasInvoker = schemaFunctions.some((fn) => !fn.security_definer)
  const securityOptions = [
    ...(hasDefiner ? [{ label: 'Definer', value: 'definer' }] : []),
    ...(hasInvoker ? [{ label: 'Invoker', value: 'invoker' }] : []),
  ]

  const functionToEdit = functions.find((fn) => fn.id.toString() === functionIdToEdit)
  const functionToDuplicate = functions.find((fn) => fn.id.toString() === functionIdToDuplicate)
  const functionToDelete = functions.find((fn) => fn.id.toString() === functionIdToDelete)

  const {
    mutate: deleteDatabaseFunction,
    isPending: isDeletingFunction,
    isSuccess: isSuccessDelete,
  } = useDatabaseFunctionDeleteMutation({
    onSuccess: (_, variables) => {
      toast.success(`Successfully removed function ${variables.func.name}`)
      void setFunctionQuery({ delete: undefined })
    },
  })

  const onDeleteFunction = () => {
    if (!project) return console.error('Project is required')
    if (!functionToDelete) return console.error('Function is required')
    if (!writeGrant.grant) {
      return toast.error(getWriteGrantToastMessage(writeGrant.status, 'delete', 'functions'))
    }

    deleteDatabaseFunction({
      func: functionToDelete,
      grant: writeGrant.grant,
      projectRef: project.ref,
      connectionString: project.connectionString,
    })
  }

  useEffect(() => {
    if (isSuccess && !!functionIdToEdit && !functionToEdit) {
      toast('Function not found')
      void setFunctionQuery({ edit: undefined })
    }
  }, [functionIdToEdit, functionToEdit, isSuccess, setFunctionQuery])

  useEffect(() => {
    if (isSuccess && !!functionIdToDuplicate && !functionToDuplicate) {
      toast('Function not found')
      void setFunctionQuery({ duplicate: undefined })
    }
  }, [functionIdToDuplicate, functionToDuplicate, isSuccess, setFunctionQuery])

  useEffect(() => {
    if (isSuccess && !!functionIdToDelete && !functionToDelete && !isSuccessDelete) {
      toast('Function not found')
      void setFunctionQuery({ delete: undefined })
    }
  }, [functionIdToDelete, functionToDelete, isSuccess, isSuccessDelete, setFunctionQuery])

  if (readGrant.status === 'denied') return <NoPermission resourceText="view database functions" />
  if (readGrant.status === 'error') {
    return (
      <AlertError
        error={readGrant.error}
        subject="Failed to check database functions permissions"
      />
    )
  }
  if (isLoading) return <GenericSkeletonLoader />
  if (isError) return <AlertError error={error} subject="Failed to retrieve database functions" />

  return (
    <>
      <div className="w-full space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 flex-wrap">
          <div className="flex flex-col lg:flex-row lg:items-center gap-2">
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
                onSelectSchema={(schema) => {
                  setFilterString('')
                  setSelectedSchema(schema)
                }}
                open={schemaSelectorOpen}
                onOpenChange={setSchemaSelectorOpen}
              />
            </Shortcut>
            <Input
              ref={searchInputRef}
              placeholder="Search for a function"
              size="tiny"
              icon={<SearchIcon />}
              value={searchInput}
              containerClassName="w-full lg:w-52"
              onChange={(e) => setSearchInput(e.target.value)}
              onClear={() => setSearchInput('')}
              onKeyDown={onSearchInputEscape(searchInput, setSearchInput)}
            />
            <ReportsSelectFilter
              label="Return Type"
              options={uniqueReturnTypes.map((type) => ({
                label: type,
                value: type,
              }))}
              value={returnTypeFilter}
              onChange={(values) =>
                void setFunctionQuery({ return_type: values.length > 0 ? values : undefined })
              }
              showSearch
            />
            <ReportsSelectFilter
              label="Security"
              options={securityOptions}
              value={securityFilter}
              onChange={(values) =>
                void setFunctionQuery({ security: values.length > 0 ? values : undefined })
              }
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

          <div className="flex items-center gap-x-2">
            {!isSchemaLocked && (
              <>
                <CreateFunctionButton createFunction={createFunction} />
                <ButtonTooltip
                  disabled={!canCreateFunctions}
                  className="px-1 pointer-events-auto"
                  icon={<AiIconAnimation size={16} />}
                  onClick={() => {
                    openSidebar(SIDEBAR_KEYS.AI_ASSISTANT)
                    aiSnap.newChat({
                      name: 'Create new function',
                      initialInput: `Create a new function for the schema ${selectedSchema} that does ...`,
                    })
                  }}
                  tooltip={{
                    content: {
                      side: 'bottom',
                      text: !canCreateFunctions
                        ? 'You need additional permissions to create functions'
                        : 'Create with Supabase Assistant',
                    },
                  }}
                />
              </>
            )}
          </div>
        </div>

        {isSchemaLocked && <ProtectedSchemaWarning schema={selectedSchema} entity="functions" />}

        {functions.length === 0 ? (
          <>
            <EmptyStatePresentational
              icon={DatabaseIcon}
              title="Add your first function"
              description="PostgreSQL functions are a set of SQL and procedural commands such as declarations, assignments, loops, or flow-of-control."
            >
              <CreateFunctionButton hideIcon variant="default" createFunction={createFunction} />
            </EmptyStatePresentational>
          </>
        ) : (
          <Card>
            <Table className="table-fixed overflow-x-auto">
              <TableHeader>
                <TableRow>
                  <TableHead key="name">Name</TableHead>
                  <TableHead key="type">Type</TableHead>
                  <TableHead key="arguments" className="table-cell">
                    Arguments
                  </TableHead>
                  <TableHead key="return_type" className="table-cell">
                    Return type
                  </TableHead>
                  <TableHead key="security" className="table-cell w-[100px]">
                    Security
                  </TableHead>
                  <TableHead key="buttons" className="w-1/6"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <FunctionList
                  filterString={filterString}
                  isLocked={isSchemaLocked}
                  returnTypeFilter={returnTypeFilter}
                  securityFilter={securityFilter}
                  duplicateFunction={duplicateFunction}
                  editFunction={editFunction}
                  deleteFunction={(fn) => void setFunctionQuery({ delete: fn.id.toString() })}
                />
              </TableBody>
            </Table>
          </Card>
        )}
      </div>

      <CreateFunction
        func={functionToEdit || functionToDuplicate}
        visible={showCreateFunctionForm || !!functionToEdit || !!functionToDuplicate}
        onClose={() => {
          void setFunctionQuery(
            { new: undefined, edit: undefined, duplicate: undefined },
            { history: 'push' }
          )
        }}
        isDuplicating={!!functionToDuplicate}
      />

      <TextConfirmModal
        variant="destructive"
        visible={!!functionToDelete}
        onCancel={() => void setFunctionQuery({ delete: undefined })}
        onConfirm={onDeleteFunction}
        title="Delete this function"
        loading={isDeletingFunction}
        confirmLabel={`Delete function ${functionToDelete?.name}`}
        confirmPlaceholder="Type in name of function"
        confirmString={functionToDelete?.name ?? 'Unknown'}
        text={
          <>
            <span>This will delete the function</span>{' '}
            <span className="font-bold text-foreground">{functionToDelete?.name}</span>{' '}
            <span>from the schema</span>{' '}
            <span className="font-bold text-foreground">{functionToDelete?.schema}</span>
          </>
        }
        alert={{ title: 'You cannot recover this function once deleted.' }}
      />
    </>
  )
}

const CreateFunctionButton = ({
  variant = 'primary',
  hideIcon = false,
  createFunction,
}: {
  variant?: 'default' | 'primary'
  hideIcon?: boolean
  createFunction: () => void
}) => {
  const { selectedSchema } = useQuerySchemaState()
  const { data: project } = useSelectedProjectQuery()
  const writeGrant = useGrant(
    'POST /platform/pg-meta/{ref}/query',
    { projectRef: project?.ref },
    { variant: 'write' }
  )
  const { isSchemaLocked } = useIsProtectedSchema({ schema: selectedSchema })
  const canAddFunctions = writeGrant.status === 'granted' && !isSchemaLocked

  if (canAddFunctions) {
    return (
      <Shortcut
        id={SHORTCUT_IDS.LIST_PAGE_NEW_ITEM}
        label="Create new function"
        onTrigger={() => createFunction()}
        side="bottom"
      >
        <Button
          variant={variant}
          className="grow"
          onClick={() => createFunction()}
          icon={hideIcon ? null : <PlusIcon />}
        >
          New function
        </Button>
      </Shortcut>
    )
  } else {
    return (
      <ButtonTooltip
        disabled
        variant={variant}
        className="grow"
        icon={hideIcon ? null : <PlusIcon />}
        tooltip={{
          content: {
            side: 'bottom',
            text:
              getWriteGrantTooltip(writeGrant.status, 'create', 'functions') ??
              'You need additional permissions to create functions',
          },
        }}
      >
        New function
      </ButtonTooltip>
    )
  }
}
