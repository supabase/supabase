import { useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { noop } from 'lodash'
import {
  CopyIcon,
  Edit2Icon,
  EditIcon,
  FileTextIcon,
  MoreVerticalIcon,
  TrashIcon,
} from 'lucide-react'
import { useMemo } from 'react'
import {
  Button,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  TableCell,
  TableRow,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'

import { stripInArgModePrefixes } from '../Functions.utils'
import { getDatabaseTriggersHref, getFilteredFunctions } from './FunctionList.utils'
import { SIDEBAR_KEYS } from '@/components/layouts/ProjectLayout/LayoutSidebar/LayoutSidebarProvider'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { TableRowNoResults } from '@/components/ui/TableRowNoResults'
import {
  databaseFunctionsQueryOptions,
  type SavedDatabaseFunction,
} from '@/data/database-functions/database-functions-query'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { useQuerySchemaState } from '@/hooks/misc/useSchemaQueryState'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useGrant } from '@/lib/grants'
import { navigateToUrl } from '@/lib/navigation'
import { useAiAssistantStateSnapshot } from '@/state/ai-assistant-state'
import { useSidebarManagerSnapshot } from '@/state/sidebar-manager-state'

interface FunctionListProps {
  filterString: string
  isLocked: boolean
  returnTypeFilter: string[]
  securityFilter: string[]
  duplicateFunction: (fn: SavedDatabaseFunction) => void
  editFunction: (fn: SavedDatabaseFunction) => void
  deleteFunction: (fn: SavedDatabaseFunction) => void
}

export const FunctionList = ({
  filterString,
  isLocked,
  returnTypeFilter,
  securityFilter,
  duplicateFunction = noop,
  editFunction = noop,
  deleteFunction = noop,
}: FunctionListProps) => {
  const navigate = useNavigate()
  const projectRef = useProjectRef()
  const { data: project } = useSelectedProjectQuery()
  const { selectedSchema: schema } = useQuerySchemaState()
  const aiSnap = useAiAssistantStateSnapshot()
  const { openSidebar } = useSidebarManagerSnapshot()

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
  const { data: functions = [] } = useQuery(
    databaseFunctionsQueryOptions({
      projectRef: project?.ref,
      connectionString: project?.connectionString,
      schema,
      grant: readGrant.grant,
    })
  )

  const _functions = useMemo(
    () =>
      getFilteredFunctions({ functions, filterString, returnTypeFilter, schema, securityFilter }),
    [functions, filterString, returnTypeFilter, schema, securityFilter]
  )

  const canUpdateFunctions = writeGrant.status === 'granted'

  if (_functions.length === 0 && filterString.length === 0) {
    return (
      <TableRow key={schema}>
        <TableCell colSpan={5}>
          <p className="text-sm text-foreground">No functions created yet</p>
          <p className="text-sm text-foreground-light">
            There are no functions found in the schema "{schema}"
          </p>
        </TableCell>
      </TableRow>
    )
  }

  if (_functions.length === 0 && filterString.length > 0) {
    return <TableRowNoResults key={schema} colSpan={5} search={filterString} />
  }

  return (
    <>
      {_functions.map((x) => {
        const isApiDocumentAvailable = schema === 'public' && x.return_type !== 'trigger'
        const argumentTypes =
          x.type === 'procedure' ? stripInArgModePrefixes(x.argument_types) : x.argument_types

        return (
          <TableRow key={x.id}>
            <TableCell className="truncate">
              <Button
                variant="text"
                className="text-link-table-cell text-sm disabled:opacity-100 disabled:no-underline p-0 hover:bg-transparent title"
                disabled={isLocked || !canUpdateFunctions}
                onClick={() => editFunction(x)}
                title={x.name}
              >
                {x.name}
              </Button>
            </TableCell>
            <TableCell className="table-cell text-foreground-light capitalize">{x.type}</TableCell>
            <TableCell className="table-cell">
              <p
                title={argumentTypes}
                className={`truncate ${argumentTypes ? 'text-foreground-light' : 'text-foreground-muted'}`}
              >
                {argumentTypes || '–'}
              </p>
            </TableCell>
            <TableCell className="table-cell">
              {x.return_type === 'trigger' ? (
                <DynamicLink
                  href={getDatabaseTriggersHref(projectRef, x.name)}
                  className="truncate text-link"
                  title={x.return_type}
                >
                  {x.return_type}
                </DynamicLink>
              ) : (
                <p
                  title={x.return_type}
                  className={cn(
                    'truncate',
                    x.return_type === null ? 'text-foreground-muted' : 'text-foreground-light'
                  )}
                >
                  {x.return_type === null ? '–' : x.return_type}
                </p>
              )}
            </TableCell>
            <TableCell className="table-cell">
              <p className="truncate text-foreground-light">
                {x.security_definer ? 'Definer' : 'Invoker'}
              </p>
            </TableCell>
            <TableCell className="text-right">
              {!isLocked && (
                <div className="flex items-center justify-end">
                  {canUpdateFunctions ? (
                    <DropdownMenu>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <DropdownMenuTrigger asChild>
                            <Button
                              aria-label={`${x.name} actions`}
                              className="px-1"
                              icon={<MoreVerticalIcon />}
                            />
                          </DropdownMenuTrigger>
                        </TooltipTrigger>
                        <TooltipContent side="bottom">More options</TooltipContent>
                      </Tooltip>
                      <DropdownMenuContent side="left" className="w-52">
                        {isApiDocumentAvailable && (
                          <>
                            <DropdownMenuItem
                              className="space-x-2"
                              onClick={() =>
                                void navigateToUrl(
                                  navigate,
                                  `/project/${projectRef}/api?rpc=${encodeURIComponent(x.name)}`
                                )
                              }
                            >
                              <FileTextIcon size={14} />
                              <p>Client API docs</p>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                          </>
                        )}
                        <DropdownMenuItem className="space-x-2" onClick={() => editFunction(x)}>
                          <Edit2Icon size={14} />
                          <p>Edit function</p>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="space-x-2"
                          onClick={() => {
                            openSidebar(SIDEBAR_KEYS.AI_ASSISTANT)
                            aiSnap.newChat({
                              name: `Update function ${x.name}`,
                              initialInput: 'Update this function to do...',
                              suggestions: {
                                title:
                                  'I can help you make a change to this function, here are a few example prompts to get you started:',
                                prompts: [
                                  {
                                    label: 'Rename Function',
                                    description: 'Rename this function to ...',
                                  },
                                  {
                                    label: 'Modify Function',
                                    description: 'Modify this function so that it ...',
                                  },
                                  {
                                    label: 'Add Trigger',
                                    description:
                                      'Add a trigger for this function that calls it when ...',
                                  },
                                ],
                              },
                              sqlSnippets: [x.complete_statement],
                            })
                          }}
                        >
                          <EditIcon size={14} />
                          <p>Edit function with Assistant</p>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="space-x-2"
                          onClick={() => duplicateFunction(x)}
                        >
                          <CopyIcon size={14} />
                          <p>Duplicate function</p>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="space-x-2" onClick={() => deleteFunction(x)}>
                          <TrashIcon size={14} className="text-destructive" />
                          <p>Delete function</p>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <ButtonTooltip
                      disabled
                      icon={<MoreVerticalIcon />}
                      className="px-1"
                      tooltip={{
                        content: {
                          side: 'left',
                          text: 'You need additional permissions to update functions',
                        },
                      }}
                    />
                  )}
                </div>
              )}
            </TableCell>
          </TableRow>
        )
      })}
    </>
  )
}
