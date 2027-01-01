import { CheckIcon, ChevronsUpDownIcon, InfoIcon, PlusIcon, XIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { useFieldArray, useFormState, useWatch, type UseFormReturn } from 'react-hook-form'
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

import { TAX_IDS, type TaxId } from './TaxID.constants'
import { getEffectiveTaxCountry, resolveStoredTaxId } from './TaxID.utils'

type TaxIdVariant = 'settings' | 'checkout'

function createTaxIdSchema(variant: TaxIdVariant) {
  const isCheckout = variant === 'checkout'
  return z.object({
    taxIds: z
      .array(
        z.object({
          type: z.string().min(1, 'Select a tax ID type.'),
          country: z.string(),
          value: z
            .string()
            .trim()
            .min(isCheckout ? 2 : 1, isCheckout ? 'Enter a valid tax ID.' : 'Enter a tax ID.'),
        })
      )
      .min(isCheckout ? 1 : 0, 'Select a tax ID type.')
      .max(2, 'You can add up to two tax IDs.')
      .refine(
        (ids) => new Set(ids.map((id) => id.type)).size === ids.length,
        'Select a different type for each tax ID.'
      ),
  })
}

export const TaxIdSchema = createTaxIdSchema('settings')
export const CheckoutTaxIdSchema = createTaxIdSchema('checkout')
export type TaxIdFormValues = z.infer<typeof TaxIdSchema>

interface TaxIdFieldsProps {
  form: UseFormReturn<TaxIdFormValues>
  disabled?: boolean
  variant?: TaxIdVariant
  addressCountry?: string
}

export const TaxIdFields = ({
  form,
  disabled,
  addressCountry,
  variant = 'settings',
}: TaxIdFieldsProps) => {
  const isCheckout = variant === 'checkout'
  const { errors } = useFormState({ control: form.control })
  const listError = errors.taxIds?.root?.message ?? errors.taxIds?.message
  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: 'taxIds',
  })
  const firstValue = useWatch({ control: form.control, name: 'taxIds.0.value' })
  const options = TAX_IDS.filter((id) => !addressCountry || id.countryIso2 === addressCountry).sort(
    (a, b) => a.country.localeCompare(b.country)
  )
  const canAddAnother = addressCountry === 'CA' && fields.length === 1 && !!firstValue?.trim()

  const handleSelect = (option: TaxId, index: number) => {
    const country = getEffectiveTaxCountry(option)
    if (fields[index]?.type === option.type && fields[index]?.country === country) return
    const row = { type: option.type, country, value: '' }
    form.clearErrors(`taxIds.${index}`)
    if (fields.length === 0) append(row)
    else update(index, row)
  }

  return (
    <fieldset className="@container min-w-0 space-y-2" disabled={disabled}>
      <legend className="flex items-center gap-2 text-sm leading-normal text-foreground">
        <span>{fields.length > 1 ? 'Business tax IDs' : 'Business tax ID'}</span>
        {!isCheckout && (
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
              Leave this blank if you’re an individual or your business doesn’t have a tax ID.
            </TooltipContent>
          </Tooltip>
        )}
      </legend>
      {fields.length === 0 && (
        <div className={cn('grid @md:grid-cols-2', isCheckout ? 'gap-x-2' : 'gap-x-6')}>
          <TaxIdPicker
            options={options}
            onSelect={(option) => handleSelect(option, 0)}
            disabled={disabled}
          />
        </div>
      )}
      {fields.map((row, index) => {
        const selected = resolveStoredTaxId(row.type, row.country, addressCountry)
        const label = selected ? formatOption(selected) : row.type
        const available = options.filter(
          (option) => !fields.some((other, i) => i !== index && other.type === option.type)
        )
        const removeLabel = label ? `Remove ${label}` : 'Remove tax ID'
        return (
          <div
            key={row.id}
            className={cn(
              'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 @md:grid-cols-2',
              isCheckout ? '@md:items-start' : '@md:items-end @md:gap-x-6'
            )}
          >
            <TaxIdPicker
              label={label}
              error={errors.taxIds?.[index]?.type?.message}
              options={available}
              selected={selected}
              onSelect={(option) => handleSelect(option, index)}
              disabled={disabled}
            />
            <div
              className={cn(
                'contents min-w-0 gap-2 @md:flex [&>div]:w-full',
                isCheckout ? 'items-start' : 'items-center'
              )}
            >
              {row.type && (
                <FormField
                  name={`taxIds.${index}.value`}
                  control={form.control}
                  render={({ field }) => (
                    <FormItemLayout hideMessage={!isCheckout}>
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
              {(!isCheckout || fields.length > 1) && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="text"
                      aria-label={removeLabel}
                      className={cn(
                        'col-start-2 row-span-2 row-start-1 px-1',
                        isCheckout && '@md:h-[34px]'
                      )}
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

function formatOption(option: TaxId) {
  return option.countryIso2 === 'CA'
    ? option.name.replace(/^CA /, '')
    : `${option.country} - ${option.name}`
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
                    {formatOption(option)}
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
