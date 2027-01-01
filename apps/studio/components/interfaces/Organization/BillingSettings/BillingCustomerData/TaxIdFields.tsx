import { CheckIcon, ChevronsUpDownIcon, InfoIcon, PlusIcon, XIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { useFieldArray, useFormState, type UseFormReturn } from 'react-hook-form'
import {
  Button,
  cn,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  FormControl,
  FormField,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'
import { z } from 'zod'

import { TAX_ID_TOOLTIP, TAX_IDS, type TaxId } from './TaxID.constants'
import {
  getEffectiveTaxCountry,
  getTaxIdOptionsForCountry,
  resolveStoredTaxId,
} from './TaxID.utils'

function createTaxIdSchema(minIds: 0 | 1) {
  return z.object({
    taxIds: z
      .array(
        z.object({
          type: z.string().min(1, 'Select a tax ID type.'),
          country: z.string(),
          value: z.string().trim().min(2, 'Enter a valid tax ID.'),
        })
      )
      .min(minIds, 'Select a tax ID type.')
      .max(2, 'You can add up to two tax IDs.')
      .refine(
        (ids) => new Set(ids.map((id) => id.type)).size === ids.length,
        'Select a different type for each tax ID.'
      ),
  })
}

export const TaxIdSchema = createTaxIdSchema(0)
export const RequiredTaxIdSchema = createTaxIdSchema(1)
export type TaxIdFormValues = z.infer<typeof TaxIdSchema>

interface TaxIdFieldsProps {
  form: UseFormReturn<TaxIdFormValues>
  disabled?: boolean
  required?: boolean
  showTooltip?: boolean
  addressCountry: string | undefined
}

export const TaxIdFields = ({
  form,
  disabled,
  addressCountry,
  required = false,
  showTooltip = true,
}: TaxIdFieldsProps) => {
  const { errors } = useFormState({ control: form.control })
  const listError = errors.taxIds?.root?.message ?? errors.taxIds?.message

  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: 'taxIds',
  })

  const options = addressCountry
    ? getTaxIdOptionsForCountry(addressCountry)
    : [...TAX_IDS].sort((a, b) => a.country.localeCompare(b.country))

  const canAddAnother = addressCountry === 'CA' && fields.length === 1
  const canRemove = !required || fields.length > 1

  const handleSelect = (option: TaxId, index: number) => {
    const country = getEffectiveTaxCountry(option)
    if (fields[index]?.type === option.type && fields[index]?.country === country) return

    form.clearErrors(`taxIds.${index}`)

    const row = { type: option.type, country, value: '' }
    if (fields.length === 0) append(row)
    else update(index, row)
  }

  return (
    <fieldset className="@container min-w-0 space-y-2" disabled={disabled}>
      <legend className="flex items-center gap-2 text-sm leading-normal text-foreground">
        <span>{fields.length > 1 ? 'Business tax IDs' : 'Business tax ID'}</span>
        {showTooltip && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                tabIndex={disabled ? -1 : 0}
                aria-label="About business tax IDs"
                className="cursor-pointer text-foreground-lighter"
              >
                <InfoIcon size={14} />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="max-w-xs text-left">
              {TAX_ID_TOOLTIP}
            </TooltipContent>
          </Tooltip>
        )}
      </legend>
      {fields.length === 0 && (
        <div className="grid gap-x-2 @md:grid-cols-2">
          <TaxIdPicker
            options={options}
            onSelect={(option) => handleSelect(option, 0)}
            disabled={disabled}
          />
        </div>
      )}
      {fields.map((row, index) => {
        const selected = resolveStoredTaxId(row.type, row.country, addressCountry)
        const label = selected ? `${selected.country} - ${selected.name}` : row.type

        const available = options.filter((option) => {
          const isSelectedElsewhere = fields.some(
            (other, i) => i !== index && other.type === option.type
          )

          return !isSelectedElsewhere
        })

        const removeLabel = label ? `Remove ${label}` : 'Remove tax ID'
        return (
          <div
            key={row.id}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 @md:grid-cols-2 @md:items-start"
          >
            <TaxIdPicker
              label={label}
              error={errors.taxIds?.[index]?.type?.message}
              options={available}
              selected={selected}
              onSelect={(option) => handleSelect(option, index)}
              disabled={disabled}
            />
            <div className="contents min-w-0 items-start gap-2 @md:flex [&>div]:w-full">
              {row.type && (
                <FormField
                  name={`taxIds.${index}.value`}
                  control={form.control}
                  render={({ field }) => (
                    <FormItemLayout>
                      <FormControl>
                        <Input
                          {...field}
                          aria-label={`${label} number`}
                          disabled={disabled}
                          placeholder={selected?.placeholder}
                        />
                      </FormControl>
                    </FormItemLayout>
                  )}
                />
              )}
              {canRemove && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="text"
                      aria-label={removeLabel}
                      className="col-start-2 row-span-2 row-start-1 px-1 @md:h-[34px]"
                      icon={<XIcon />}
                      disabled={disabled}
                      onClick={() => remove(index)}
                    />
                  </TooltipTrigger>
                  <TooltipContent>{removeLabel}</TooltipContent>
                </Tooltip>
              )}
            </div>
          </div>
        )
      })}
      {listError && (
        <p role="alert" className="text-sm text-destructive">
          {listError}
        </p>
      )}
      {canAddAnother && (
        <Button
          type="button"
          variant="text"
          className="px-0"
          icon={<PlusIcon />}
          disabled={disabled}
          onClick={() => append({ type: '', value: '', country: 'CA' })}
        >
          Add another tax ID
        </Button>
      )}
    </fieldset>
  )
}

interface TaxIdPickerProps {
  label?: string
  error?: string
  options: readonly TaxId[]
  selected?: TaxId
  disabled?: boolean
  onSelect: (option: TaxId) => void
}

function TaxIdPicker({ label, error, options, selected, disabled, onSelect }: TaxIdPickerProps) {
  const [open, setOpen] = useState(false)
  const listboxId = useId()
  const errorId = useId()

  return (
    <div className="min-w-0">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            role="combobox"
            aria-label={label || 'Select tax ID'}
            size="medium"
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : undefined}
            aria-expanded={open}
            aria-controls={listboxId}
            className={cn('w-full justify-between h-[34px] pr-2', !label && 'text-muted')}
            iconRight={
              <ChevronsUpDownIcon className="h-4 w-4 shrink-0 opacity-50" strokeWidth={1.5} />
            }
          >
            {label || 'Select tax ID'}
          </Button>
        </PopoverTrigger>
        <PopoverContent id={listboxId} sameWidthAsTrigger className="p-0" align="start">
          <Command>
            <CommandInput placeholder="Search tax IDs..." />
            <CommandList>
              <CommandEmpty>No tax ID found.</CommandEmpty>
              <CommandGroup>
                {options.map((option) => (
                  <CommandItem
                    key={option.name}
                    value={`${option.country} - ${option.name}`}
                    onSelect={() => {
                      onSelect(option)
                      setOpen(false)
                    }}
                  >
                    <CheckIcon
                      className={cn(
                        'mr-2 h-4 w-4',
                        selected?.name === option.name ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                    {option.country} - {option.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {error && (
        <p id={errorId} className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
