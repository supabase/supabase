import { useParams } from 'common'
import { MaximizeIcon } from 'lucide-react'
import { useCallback, useState } from 'react'
import type { RenderEditCellProps } from 'react-data-grid'
import { toast } from 'sonner'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'

import { BlockKeys } from '../common/BlockKeys'
import { NullValue } from '../common/NullValue'
import { TruncatedWarningOverlay } from './TruncatedWarningOverlay'
import { useIsQueueOperationsEnabled } from '@/components/interfaces/Account/Preferences/useDashboardSettings'
import { isValueTruncated } from '@/components/interfaces/TableGridEditor/SidePanelEditor/RowEditor/RowEditor.utils'
import { CodeEditor } from '@/components/ui/CodeEditor/CodeEditor'
import { useTableEditorQuery } from '@/data/table-editor/table-editor-query'
import { isTableLike } from '@/data/table-editor/table-editor-types'
import { useGetCellValueMutation } from '@/data/table-rows/get-cell-value-mutation'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { minifyJSON, prettifyJSON, removeJSONTrailingComma, tryParseJson } from '@/lib/helpers'
import { RoleImpersonationState } from '@/lib/role-impersonation'
import { useTrack } from '@/lib/telemetry/track'
import { useRoleImpersonationStateSnapshot } from '@/state/role-impersonation-state'

const verifyJSON = (value: string) => {
  try {
    JSON.parse(value)
    return true
  } catch (err) {
    return false
  }
}

interface JsonEditorProps<TRow, TSummaryRow = unknown> extends RenderEditCellProps<
  TRow,
  TSummaryRow
> {
  isEditable: boolean
  /** Array values are saved parsed, whereas json and jsonb values are saved as JSON text */
  isArray?: boolean
  onExpandEditor: (column: string, row: TRow) => void
}

const tryFormatInitialValue = (value: string) => {
  try {
    JSON.parse(value)
    return value
  } catch (err) {
    if (typeof value === 'string') {
      return value.replaceAll(`\"`, `"`)
    } else {
      return JSON.stringify(value)
    }
  }
}

export const JsonEditor = <TRow, TSummaryRow = unknown>({
  row,
  column,
  isEditable = true,
  isArray = false,
  onRowChange,
  onExpandEditor,
}: JsonEditorProps<TRow, TSummaryRow>) => {
  const track = useTrack()
  const { id: _id } = useParams()
  const id = _id ? Number(_id) : undefined
  const { data: project } = useSelectedProjectQuery()
  const isQueueOperationsEnabled = useIsQueueOperationsEnabled()

  const { data: selectedTable } = useTableEditorQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
    id,
  })

  const rawInitialValue = row[column.key as keyof TRow] as unknown
  const initialValue =
    rawInitialValue === null || rawInitialValue === undefined || typeof rawInitialValue === 'string'
      ? rawInitialValue
      : JSON.stringify(rawInitialValue)

  const jsonString = prettifyJSON(initialValue ? tryFormatInitialValue(initialValue) : '')

  const isTruncated = isValueTruncated(initialValue)
  const [isPopoverOpen, setIsPopoverOpen] = useState(true)
  const [value, setValue] = useState<string | null>(jsonString)
  const applyChangesLabel = isQueueOperationsEnabled ? 'Queue changes' : 'Save changes'

  const { mutate: getCellValue, isPending, isSuccess } = useGetCellValueMutation()
  const roleImpersonationState = useRoleImpersonationStateSnapshot()

  const loadFullValue = () => {
    if (selectedTable === undefined || project === undefined || !isTableLike(selectedTable)) return
    if (selectedTable.primary_keys.length === 0) {
      return toast('Unable to load value as table has no primary keys')
    }

    const pkMatch = selectedTable.primary_keys.reduce((a, b) => {
      return { ...a, [b.name]: (row as any)[b.name] }
    }, {})

    getCellValue(
      {
        table: { schema: selectedTable.schema, name: selectedTable.name },
        column: column.name as string,
        pkMatch,
        asText: !isArray,
        projectRef: project?.ref,
        connectionString: project?.connectionString,
        roleImpersonationState: roleImpersonationState as RoleImpersonationState,
      },
      {
        onSuccess: (data) => {
          setValue(isArray ? JSON.stringify(data) : data)
        },
      }
    )
  }

  const cancelChanges = useCallback(() => {
    if (isEditable) onRowChange(row, true)
    setIsPopoverOpen(false)
  }, [])

  const saveChanges = useCallback(
    (newValue: string | null) => {
      const updatedValue = newValue !== null ? removeJSONTrailingComma(newValue) : newValue
      if (updatedValue !== value) {
        commitChange(newValue)
      } else {
        setIsPopoverOpen(false)
      }
    },
    [isSuccess]
  )

  const onChange = (_value: string | undefined) => {
    if (!isEditable) return
    if (!_value || _value == '') setValue(null)
    else setValue(_value)
  }

  const onSelectExpand = () => {
    track('table_editor_cell_editor_opened', { editorType: 'json' })
    cancelChanges()
    const parsedValue = tryParseJson(value)
    onExpandEditor(column.key, {
      ...row,
      [column.key]: (isArray ? parsedValue : parsedValue && value) || (row as any)[column.key],
    })
  }

  const commitChange = (newValue: string | null) => {
    if (!isEditable) return

    if (!newValue) {
      onRowChange({ ...row, [column.key]: null }, true)
      setIsPopoverOpen(false)
    } else if (verifyJSON(newValue)) {
      onRowChange(
        { ...row, [column.key]: isArray ? JSON.parse(newValue) : minifyJSON(newValue) },
        true
      )
      setIsPopoverOpen(false)
    } else {
      toast.error('Please enter a valid JSON')
    }
  }

  return (
    <Popover open={isPopoverOpen}>
      <PopoverTrigger asChild>
        <div
          className={`${
            !!value && jsonString.trim().length == 0 ? 'sb-grid-fill-container' : ''
          } text-grid overflow-hidden text-ellipsis px-2`}
          onClick={() => setIsPopoverOpen(!isPopoverOpen)}
        >
          {value === null || value === '' ? <NullValue /> : jsonString}
        </div>
      </PopoverTrigger>
      <PopoverContent side="bottom" align="start" sideOffset={-35} className="rounded-none p-0">
        {isTruncated && !isSuccess ? (
          <div className="flex items-center justify-center flex-col relative">
            <CodeEditor
              isReadOnly
              hideLineNumbers
              language="plaintext"
              value={value ?? ''}
              className="h-[200px]"
            />
            <TruncatedWarningOverlay isLoading={isPending} loadFullValue={loadFullValue} />
          </div>
        ) : (
          <BlockKeys value={value} onEscape={cancelChanges} onEnter={saveChanges}>
            <CodeEditor
              hideLineNumbers
              isReadOnly={!isEditable}
              language="json"
              value={value ?? ''}
              onInputChange={onChange}
              className="h-[200px] border-b"
            />
            <div className="flex items-start justify-between p-2 bg-surface-200 gap-x-2">
              {isEditable && (
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <div className="px-1.5 py-[2.5px] rounded-sm bg-selection border border-strong flex items-center justify-center">
                      <span className="text-[10px]">⏎</span>
                    </div>
                    <p className="text-xs text-foreground-light">{applyChangesLabel}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="px-1 py-[2.5px] rounded-sm bg-selection border border-strong flex items-center justify-center">
                      <span className="text-[10px]">Esc</span>
                    </div>
                    <p className="text-xs text-foreground-light">Cancel changes</p>
                  </div>
                </div>
              )}
              <Tooltip>
                <TooltipTrigger asChild>
                  <div
                    className={[
                      'border border-strong rounded-sm p-1 flex items-center justify-center',
                      'transition cursor-pointer bg-selection hover:bg-border-strong',
                    ].join(' ')}
                    onClick={() => onSelectExpand()}
                  >
                    <MaximizeIcon size={12} strokeWidth={2} />
                  </div>
                </TooltipTrigger>
                <TooltipContent side="bottom" align="center">
                  <span>Expand editor</span>
                </TooltipContent>
              </Tooltip>
            </div>
          </BlockKeys>
        )}
      </PopoverContent>
    </Popover>
  )
}
