import type { PGTable } from '@supabase/pg-meta'
import { isEmpty, noop, partition } from 'lodash'
import { useEffect, useMemo, useState } from 'react'
import { Label, SidePanel, Switch } from 'ui'

import { ActionBar } from '../ActionBar'
import { formatForeignKeys } from '../ForeignKeySelector/ForeignKeySelector.utils'
import { ForeignRowSelector } from './ForeignRowSelector/ForeignRowSelector'
import { HeaderTitle } from './HeaderTitle'
import { InputField } from './InputField'
import { JsonEditor } from './JsonEditor'
import { RowCreationOptions } from './RowCreationOptions'
import type { EditValue, RowField } from './RowEditor.types'
import {
  convertByteaToHex,
  generateReusedRowFields,
  generateRowFields,
  generateRowObjectFromFields,
  generateUpdateRowPayload,
  getPrimaryKeyMatch,
  getTruncatedFieldNames,
  mergeLargeValues,
  validateFields,
} from './RowEditor.utils'
import { TextEditor } from './TextEditor'
import { useCopiedLargeValues } from './useCopiedLargeValues'
import type { SupaRow } from '@/components/grid/types'
import { getStableRowIdentifiers } from '@/components/grid/utils/queueOperationUtils'
import { useIsQueueOperationsEnabled } from '@/components/interfaces/Account/Preferences/useDashboardSettings'
import { useForeignKeyConstraintsQuery } from '@/data/database/foreign-key-constraints-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useTrack } from '@/lib/telemetry/track'

export interface RowEditorProps {
  row?: SupaRow
  /** Seeds a new record from an existing row; primary key, identity, and generated values are cleared */
  duplicateFrom?: SupaRow
  selectedTable: PGTable
  visible: boolean
  editable?: boolean
  closePanel: () => void
  saveChanges: (payload: any, isNewRecord: boolean, configuration: any, resolve: () => void) => void
  updateEditorDirty: () => void
}

const formId = 'row-editor-panel'

export const RowEditor = ({
  row,
  duplicateFrom,
  selectedTable,
  visible = false,
  editable = true,
  closePanel = noop,
  saveChanges = noop,
  updateEditorDirty = noop,
}: RowEditorProps) => {
  const track = useTrack()
  const { data: project } = useSelectedProjectQuery()
  const isQueueOperationsEnabled = useIsQueueOperationsEnabled()
  const applyChangesLabel = isQueueOperationsEnabled ? 'Queue changes' : 'Save'

  const [errors, setErrors] = useState<Record<string, unknown>>({})
  const [rowFields, setRowFields] = useState<RowField[]>([])

  const [selectedValueForTextEdit, setSelectedValueForTextEdit] = useState<EditValue>()
  const [selectedValueForJsonEdit, setSelectedValueForJsonEdit] = useState<EditValue>()

  const [isSelectingForeignKey, setIsSelectingForeignKey] = useState<boolean>(false)
  const [referenceRow, setReferenceRow] = useState<RowField>()

  const isNewRecord = row === undefined
  const isEditingText = selectedValueForTextEdit !== undefined
  const isEditingJson = selectedValueForJsonEdit !== undefined

  const [loading, setLoading] = useState(false)

  // Duplicating a row copies the values the grid truncated by fetching them in full
  const copiedLargeValues = useCopiedLargeValues({
    table: selectedTable,
    onValuesLoaded: (values) =>
      setRowFields((fields) => mergeLargeValues({ fields, values }).fields),
  })
  const [createMore, setCreateMore] = useState(false)
  const [keepValues, setKeepValues] = useState(false)

  // Generated columns are always computed by the database, so they are excluded from the form.
  // They remain in rowFields as primary key identifiers may rely on them.
  const [requiredFields, optionalFields] = partition(
    rowFields.filter((rowField) => !rowField.isGenerated),
    (rowField: any) => !rowField.isNullable
  )

  const { data } = useForeignKeyConstraintsQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
    schema: selectedTable.schema,
  })
  const foreignKeys = formatForeignKeys(
    (data ?? []).filter(
      (fk) => fk.source_schema === selectedTable?.schema && fk.source_table === selectedTable?.name
    )
  )
  const foreignKey = useMemo(
    () =>
      foreignKeys && referenceRow?.foreignKey?.id
        ? foreignKeys.find((key) => key.id === referenceRow.foreignKey?.id)
        : undefined,
    [foreignKeys, referenceRow?.foreignKey?.id]
  )

  useEffect(() => {
    if (!visible) {
      copiedLargeValues.reset()
      return
    }

    setErrors({})
    if (duplicateFrom === undefined) {
      copiedLargeValues.reset()
      setRowFields(generateRowFields(row, selectedTable, foreignKeys))
      return
    }

    const sourceFields = generateRowFields(duplicateFrom, selectedTable, foreignKeys)
    setRowFields(
      generateReusedRowFields({
        fields: sourceFields,
        duplicateFrom,
        blankFields: generateRowFields(undefined, selectedTable, foreignKeys),
      })
    )
    copiedLargeValues.load({
      columns: getTruncatedFieldNames(sourceFields),
      pkMatch: getPrimaryKeyMatch({ row: duplicateFrom, table: selectedTable }),
    })
  }, [visible])

  const onUpdateField = (changes: Record<string, any>) => {
    const updatedProperties = Object.keys(changes)
    const updatedFields = rowFields.map((field) => {
      if (updatedProperties.includes(field.name)) {
        return {
          ...field,
          value: changes[field.name],
          dateTimeCopy: field.dateTimeCopy && { ...field.dateTimeCopy, edited: true },
        }
      } else {
        return field
      }
    })
    setRowFields(updatedFields)
    updateEditorDirty()
  }

  const handleOpenJsonEditor = (value: EditValue) => {
    track('table_editor_cell_editor_opened', { editorType: 'json' })
    setSelectedValueForJsonEdit(value)
  }

  const handleOpenTextEditor = (value: EditValue) => {
    track('table_editor_cell_editor_opened', { editorType: 'text' })
    setSelectedValueForTextEdit(value)
  }

  const onOpenForeignRowSelector = async (row: RowField) => {
    setIsSelectingForeignKey(true)
    setReferenceRow(row)
  }

  const onSelectForeignRowValue = (value?: { [key: string]: any }) => {
    if (referenceRow !== undefined && value !== undefined) {
      onUpdateField(value)
    }

    setIsSelectingForeignKey(false)
    setReferenceRow(undefined)
  }

  const onSaveChanges = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // Saving before the full values arrive would save blanks where values were expected
    if (copiedLargeValues.isLoading) return

    const errors = validateFields(rowFields)
    setErrors(errors)
    setLoading(true)

    if (isEmpty(errors)) {
      updateEditorDirty()

      const payload = isNewRecord
        ? generateRowObjectFromFields({ fields: rowFields, useDefaultForEmptyValues: true })
        : generateUpdateRowPayload(row, rowFields)

      const configuration = { identifiers: {}, rowIdx: -1 }
      if (!isNewRecord) {
        const primaryKeyColumns = rowFields.filter((field) => field.isPrimaryKey)
        const identifiers = {} as Record<string, unknown>
        primaryKeyColumns.forEach((column) => {
          identifiers[column.name] =
            column.format === 'bytea' ? convertByteaToHex(row![column.name]) : row![column.name]
        })
        configuration.identifiers = getStableRowIdentifiers(row!, identifiers)
        configuration.rowIdx = row!.idx
      }

      saveChanges(payload, isNewRecord, { ...configuration, createMore }, (err?: any) => {
        setLoading(false)
        if (!err && createMore && isNewRecord) {
          const blankFields = generateRowFields(undefined, selectedTable, foreignKeys)
          setRowFields(
            keepValues ? generateReusedRowFields({ fields: rowFields, blankFields }) : blankFields
          )
          setErrors({})
        }
      })
    } else {
      setLoading(false)
    }
  }

  // Transform the rowFields to a dictionary of column names to values. Used to pass to the TextEditor
  const editedRow = useMemo(() => {
    return rowFields.reduce(
      (acc, field) => {
        acc[field.name] = field.value
        return acc
      },
      {} as Record<string, unknown>
    )
  }, [rowFields])

  return (
    <SidePanel
      data-testid="side-panel-row-editor"
      // hideFooter
      size="large"
      key="RowEditor"
      visible={visible}
      header={<HeaderTitle isNewRecord={isNewRecord} tableName={selectedTable.name} />}
      className={`transition-all duration-100 ease-in ${
        isEditingText || isEditingJson || isSelectingForeignKey ? ' mr-32' : ''
      }`}
      onCancel={closePanel}
      customFooter={
        <ActionBar
          loading={loading}
          formId={formId}
          backButtonLabel="Cancel"
          applyButtonLabel={applyChangesLabel}
          closePanel={closePanel}
          hideApply={!editable}
          disableApply={copiedLargeValues.isLoading}
          visible={visible}
        >
          {isNewRecord && editable && (
            <div className="flex items-center space-x-2">
              <Switch
                id="create-more"
                size="small"
                checked={createMore}
                onCheckedChange={(checked) => setCreateMore(checked)}
              />
              <Label htmlFor="create-more">Create more</Label>
              {createMore && (
                <RowCreationOptions keepValues={keepValues} onKeepValuesChange={setKeepValues} />
              )}
            </div>
          )}
        </ActionBar>
      }
    >
      <form id={formId} onSubmit={(e) => onSaveChanges(e)} className="h-full">
        <div className="flex h-full flex-col">
          <div className="flex grow flex-col">
            {requiredFields.length > 0 && (
              <SidePanel.Content>
                <div className="space-y-10 py-6">
                  {requiredFields.map((field: RowField) => {
                    return (
                      <InputField
                        key={field.id}
                        field={field}
                        errors={errors}
                        onUpdateField={onUpdateField}
                        onEditJson={handleOpenJsonEditor}
                        onEditText={handleOpenTextEditor}
                        onSelectForeignKey={() => onOpenForeignRowSelector(field)}
                        status={copiedLargeValues.statuses[field.name]}
                        isEditable={
                          editable && copiedLargeValues.statuses[field.name] !== 'loading'
                        }
                        isNewRow={isNewRecord || '__tempId' in row}
                      />
                    )
                  })}
                </div>
              </SidePanel.Content>
            )}
            {optionalFields.length > 0 && (
              <>
                {requiredFields.length > 0 && <SidePanel.Separator />}
                <SidePanel.Content>
                  <div className="space-y-10 py-6">
                    <div>
                      <h3 className="text-base text-foreground">Optional Fields</h3>
                      <p className="text-sm text-foreground-lighter">
                        These are columns that do not need any value
                      </p>
                    </div>
                    {optionalFields.map((field: RowField) => {
                      return (
                        <InputField
                          key={field.id}
                          field={field}
                          errors={errors}
                          onUpdateField={onUpdateField}
                          onEditText={handleOpenTextEditor}
                          onEditJson={handleOpenJsonEditor}
                          onSelectForeignKey={() => onOpenForeignRowSelector(field)}
                          status={copiedLargeValues.statuses[field.name]}
                          isEditable={
                            editable && copiedLargeValues.statuses[field.name] !== 'loading'
                          }
                          isNewRow={isNewRecord || '__tempId' in row}
                        />
                      )
                    })}
                  </div>
                </SidePanel.Content>
              </>
            )}

            <TextEditor
              visible={isEditingText}
              row={editedRow}
              column={selectedValueForTextEdit?.column ?? ''}
              closePanel={() => setSelectedValueForTextEdit(undefined)}
              onSaveField={(value) => {
                onUpdateField({ [selectedValueForTextEdit?.column ?? '']: value })
                setSelectedValueForTextEdit(undefined)
              }}
              readOnly={!editable}
            />
            <JsonEditor
              visible={isEditingJson}
              row={editedRow}
              column={selectedValueForJsonEdit?.column ?? ''}
              closePanel={() => setSelectedValueForJsonEdit(undefined)}
              onSaveJSON={(value) => {
                onUpdateField({ [selectedValueForJsonEdit?.column ?? '']: value })
                setSelectedValueForJsonEdit(undefined)
              }}
              readOnly={!editable}
            />
          </div>
        </div>
      </form>

      <ForeignRowSelector
        key={`foreign-row-selector-${foreignKey?.id ?? 'null'}`}
        visible={isSelectingForeignKey}
        foreignKey={foreignKey}
        onSelect={onSelectForeignRowValue}
        closePanel={() => {
          setIsSelectingForeignKey(false)
          setReferenceRow(undefined)
        }}
      />
    </SidePanel>
  )
}
