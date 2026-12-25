import { includes, noop } from 'lodash'
import { EditIcon, ExpandIcon, EyeIcon } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupTextarea,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  TextArea,
} from 'ui'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'

import { DATETIME_TYPES, JSON_TYPES, TEXT_TYPES } from '../SidePanelEditor.constants'
import { DateTimeInput } from './DateTimeInput'
import type { EditValue, LargeValueStatus, RowField } from './RowEditor.types'
import { isValueTruncated } from './RowEditor.utils'

const TRUNCATE_DESCRIPTION =
  'Note: Value is too large to be rendered in the dashboard. Please expand the editor to edit the value'

const LARGE_VALUE_NOTICES: Record<LargeValueStatus, string> = {
  loading: 'Loading full value...',
  'too-large': 'Value is too large to copy.',
  'no-primary-key': 'Unable to copy value: table has no primary key.',
  failed: 'Unable to load value.',
}

export interface InputFieldProps {
  field: RowField
  /** Set while a value copied from another row is loading, or when it couldn't be copied */
  status?: LargeValueStatus
  errors: any
  isNewRow?: boolean
  isEditable?: boolean
  onUpdateField?: (changes: object) => void
  onEditJson?: (data: any) => void
  onEditText?: (data: EditValue) => void
  onSelectForeignKey?: () => void
}

export const InputField = ({
  field,
  status,
  errors,
  isNewRow = false,
  isEditable = true,
  onUpdateField = noop,
  onEditJson = noop,
  onEditText = noop,
  onSelectForeignKey = noop,
}: InputFieldProps) => {
  const notice = status !== undefined ? LARGE_VALUE_NOTICES[status] : undefined
  // The expanded editors can save an edit that the fetched value would then replace
  const isLoadingValue = status === 'loading'

  if (field.enums.length > 0) {
    const isArray = field.format[0] === '_'
    if (isArray) {
      return (
        <FormItemLayout
          isReactForm={false}
          layout="horizontal"
          label={field.name}
          labelOptional={field.format}
          description={field.comment}
          className="[&>div:first-child>span]:text-foreground-lighter"
          error={errors[field.name]}
        >
          <TextArea
            data-testid={`${field.name}-input`}
            className="text-sm"
            disabled={!isEditable}
            rows={5}
            value={field.value ?? ''}
            placeholder={
              field.defaultValue === null
                ? ''
                : typeof field.defaultValue === 'string' && field.defaultValue.length === 0
                  ? 'EMPTY'
                  : `Default: ${field.defaultValue}`
            }
            onChange={(event) => onUpdateField({ [field.name]: event.target.value })}
          />
        </FormItemLayout>
      )
    } else {
      // Radix reserves the empty string for clearing the selection, but it's a valid enum label.
      const prefix = 'enum:'
      // Quote the whole list on collision so a label containing quotes stays distinct too.
      const quoteLabels =
        field.enums.includes('---') ||
        (field.enums.includes('') && field.enums.includes('Empty string'))
      return (
        <FormItemLayout
          isReactForm={false}
          layout="horizontal"
          label={field.name}
          labelOptional={field.format}
          description={field.comment}
          className="[&>div:first-child>span]:text-foreground-lighter"
        >
          <Select
            value={field.value == null ? '' : prefix + field.value}
            onValueChange={(value) =>
              onUpdateField({
                [field.name]: value.startsWith(prefix) ? value.slice(prefix.length) : null,
              })
            }
            disabled={!isEditable}
          >
            <SelectTrigger>
              <SelectValue placeholder="---" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="null">---</SelectItem>
                {field.enums.map((value) => (
                  <SelectItem key={value} value={prefix + value}>
                    {quoteLabels ? JSON.stringify(value) : value === '' ? 'Empty string' : value}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </FormItemLayout>
      )
    }
  }

  if (field.foreignKey !== undefined) {
    return (
      <FormItemLayout
        isReactForm={false}
        layout="horizontal"
        label={field.name}
        labelOptional={field.format}
        description={
          <>
            <>
              {field.comment && (
                <span className="text-sm text-foreground-lighter">{field.comment} </span>
              )}
              <span className="text-sm text-foreground-lighter">
                {field.comment && <span>(</span>}
                <span>Has a foreign key relation to</span>
              </span>
              <span className="text-code font-mono text-xs text-foreground-lighter">
                {field.foreignKey.target_table_schema}.{field.foreignKey.target_table_name}.
                {field.foreignKey.target_column_name}
              </span>
              {field.comment && <span className="text-sm text-foreground-lighter">{`)`}</span>}
            </>
          </>
        }
        className="[&>div:first-child>span]:text-foreground-lighter"
        error={errors[field.name]}
      >
        <InputGroup>
          <InputGroupInput
            data-testid={`${field.name}-input`}
            placeholder={field.defaultValue !== null ? `Default: ${field.defaultValue}` : 'NULL'}
            value={field.value ?? ''}
            disabled={!isEditable}
            onChange={(event) => onUpdateField({ [field.name]: event.target.value })}
          />
          <InputGroupAddon align="inline-end">
            {isEditable && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <InputGroupButton variant="default" icon={<EditIcon />} className="px-1.5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-28">
                  {field.isNullable && (
                    <DropdownMenuItem onClick={() => onUpdateField({ [field.name]: null })}>
                      Set to NULL
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={onSelectForeignKey}>Select record</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </InputGroupAddon>
        </InputGroup>
      </FormItemLayout>
    )
  }

  if (includes(TEXT_TYPES, field.format)) {
    const isTruncated = isValueTruncated(field.value, field.format)

    /**
     * Handle `undefined` as the default value of the input field
     * Otherwise, NULL should be treated as NULL, empty strings should be treated as empty strings
     */

    return (
      <FormItemLayout
        isReactForm={false}
        layout="horizontal"
        label={field.name}
        labelOptional={field.format}
        description={
          <>
            {field.comment && <p>{field.comment}</p>}
            {isTruncated && <p>{TRUNCATE_DESCRIPTION}</p>}
            {notice && <p>{notice}</p>}
          </>
        }
        error={errors[field.name]}
      >
        <InputGroup>
          <InputGroupTextarea
            data-testid={`${field.name}-input`}
            className="text-sm"
            disabled={!isEditable || isTruncated}
            rows={5}
            value={field.value ?? ''}
            placeholder={
              field.value === null
                ? 'NULL'
                : field.value === '' ||
                    (typeof field.defaultValue === 'string' && field.defaultValue.length === 0)
                  ? 'EMPTY'
                  : `Default: ${field.defaultValue === null ? 'NULL' : field.defaultValue}`
            }
            onChange={(event) => onUpdateField({ [field.name]: event.target.value })}
          />
          <InputGroupAddon align="block-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <InputGroupButton
                  data-testid={`${field.name}-field-actions`}
                  variant="default"
                  icon={<EditIcon />}
                  className="ml-auto px-1.5"
                  disabled={isLoadingValue}
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-28">
                {isEditable && (
                  <>
                    <DropdownMenuItem onClick={() => onUpdateField({ [field.name]: null })}>
                      Set to NULL
                    </DropdownMenuItem>
                    {isNewRow && (
                      <DropdownMenuItem onClick={() => onUpdateField({ [field.name]: undefined })}>
                        Set to Default
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                  </>
                )}

                <DropdownMenuItem
                  onClick={() => onEditText({ column: field.name, value: field.value || '' })}
                >
                  Expand editor
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </InputGroupAddon>
        </InputGroup>
      </FormItemLayout>
    )
  }

  if (includes(JSON_TYPES, field.format)) {
    const isTruncated = isValueTruncated(field.value, field.format)

    return (
      <FormItemLayout
        isReactForm={false}
        layout="horizontal"
        label={field.name}
        labelOptional={field.format}
        description={
          <>
            {field.comment && <p>{field.comment}</p>}
            {isTruncated && <p>{TRUNCATE_DESCRIPTION}</p>}
            {notice && <p>{notice}</p>}
          </>
        }
        error={errors[field.name]}
      >
        <InputGroup>
          <InputGroupInput
            data-testid={`${field.name}-input`}
            value={field.value ?? ''}
            disabled={!isEditable || isTruncated}
            placeholder={!!field?.defaultValue ? `Default: ${field.defaultValue}` : 'NULL'}
            onChange={(event) => onUpdateField({ [field.name]: event.target.value })}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              variant="default"
              type="button"
              icon={isEditable ? <EditIcon /> : <ExpandIcon />}
              className="px-1.5"
              disabled={isLoadingValue}
              onClick={() => onEditJson({ column: field.name, value: field.value })}
            />
          </InputGroupAddon>
        </InputGroup>
      </FormItemLayout>
    )
  }

  if (includes(DATETIME_TYPES, field.format)) {
    return (
      <DateTimeInput
        name={field.name}
        format={field.format}
        value={field.value ?? ''}
        isNullable={field.isNullable}
        description={
          <>
            {field.defaultValue && <p>Default: {field.defaultValue}</p>}
            {field.comment && <p>{field.comment}</p>}
          </>
        }
        onChange={(value) => onUpdateField({ [field.name]: value })}
        disabled={!isEditable}
      />
    )
  }

  if (field.format === 'bool') {
    const options = [
      { value: 'true', label: 'TRUE' },
      { value: 'false', label: 'FALSE' },
      ...(field.isNullable ? [{ value: 'null', label: 'NULL' }] : []),
    ]

    const defaultValue = field.value === null ? undefined : field.value

    return (
      <FormItemLayout
        isReactForm={false}
        layout="horizontal"
        label={field.name}
        labelOptional={field.format}
        description={field.comment}
      >
        <Select
          value={defaultValue === null ? 'null' : defaultValue}
          onValueChange={(value) => onUpdateField({ [field.name]: value })}
          disabled={!isEditable}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select a value" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </FormItemLayout>
    )
  }

  if (field.format === 'bytea') {
    return (
      <FormItemLayout
        isReactForm={false}
        layout="horizontal"
        label={field.name}
        labelOptional={field.format}
        description={
          <>
            {field.comment && <p>{field.comment}</p>}
            <p>Bytea columns are edited and displayed as hex in the dashboard</p>
            {notice && <p>{notice}</p>}
          </>
        }
        error={errors[field.name]}
      >
        <Input
          data-testid={`${field.name}-input`}
          value={field.value ?? ''}
          placeholder={`\\x`}
          disabled={!isEditable}
          onChange={(event) => onUpdateField({ [field.name]: event.target.value })}
        />
      </FormItemLayout>
    )
  }

  const isTruncated = isValueTruncated(field.value, field.format)

  return (
    <FormItemLayout
      isReactForm={false}
      layout="horizontal"
      label={field.name}
      labelOptional={field.format}
      description={
        <>
          {field.comment && <p>{field.comment}</p>}
          {isTruncated && <p>{TRUNCATE_DESCRIPTION}</p>}
          {notice && <p>{notice}</p>}
        </>
      }
      error={errors[field.name]}
    >
      <InputGroup>
        <InputGroupInput
          data-testid={`${field.name}-input`}
          value={field.value ?? ''}
          placeholder={
            field.isIdentity
              ? 'Automatically generated as identity'
              : field.defaultValue !== null
                ? `Default: ${field.defaultValue}`
                : 'NULL'
          }
          disabled={!isEditable || isTruncated}
          onChange={(event) => onUpdateField({ [field.name]: event.target.value })}
        />
        <InputGroupAddon align="inline-end">
          {isTruncated ? (
            <InputGroupButton
              variant="default"
              type="button"
              onClick={() => onEditJson({ column: field.name, value: field.value })}
              icon={isEditable ? <EditIcon /> : <EyeIcon />}
            >
              {isEditable ? 'Edit' : 'View'}
            </InputGroupButton>
          ) : undefined}
        </InputGroupAddon>
      </InputGroup>
    </FormItemLayout>
  )
}
