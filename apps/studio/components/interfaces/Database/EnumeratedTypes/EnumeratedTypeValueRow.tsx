import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVerticalIcon, XIcon } from 'lucide-react'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'
import { FormControl, FormField, FormItem, FormLabel, FormMessage, Input } from 'ui'

import { ButtonTooltip } from '@/components/ui/ButtonTooltip'

interface EnumeratedTypeValueRowProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> {
  control: Control<TFieldValues>
  index: number
  id: string
  name: TName
  isDisabled?: boolean
  onRemoveValue: () => void
}

export const EnumeratedTypeValueRow = <TFieldValues extends FieldValues>({
  control,
  index,
  id,
  name,
  isDisabled = false,
  onRemoveValue,
}: EnumeratedTypeValueRowProps<TFieldValues>) => {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition } =
    useSortable({
      disabled: isDisabled,
      id,
    })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <FormField
      control={control}
      name={name}
      render={({ field: inputField }) => (
        <FormItem ref={setNodeRef} style={style} className="pb-2">
          <FormLabel className="sr-only">Value {index}</FormLabel>
          <FormControl>
            <div className="flex items-center gap-x-2">
              <button
                ref={setActivatorNodeRef}
                {...attributes}
                {...listeners}
                className={`opacity-50 hover:opacity-100 disabled:hover:opacity-50 transition cursor-grab ${
                  isDisabled ? 'text-foreground-lighter cursor-default!' : 'text-foreground'
                }`}
                type="button"
                tabIndex={isDisabled ? -1 : 0}
                disabled={isDisabled}
              >
                <GripVerticalIcon size={16} strokeWidth={1.5} />
              </button>
              <Input {...inputField} className="w-full" />
              <ButtonTooltip
                disabled={isDisabled}
                icon={<XIcon />}
                className="px-1 shrink-0"
                onClick={() => onRemoveValue()}
                aria-label="Remove value"
                // Tooltip repeats the label; screen readers would read it twice
                aria-describedby={undefined}
                tooltip={{ content: { side: 'bottom', text: 'Remove value' } }}
              />
            </div>
          </FormControl>
          <FormMessage className="ml-6" />
        </FormItem>
      )}
    />
  )
}
