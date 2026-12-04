'use client'

import { Field, FieldDescription, FieldError, FieldLabel } from '@ui-sdk/react/field'
import { AnimatePresence, motion } from 'motion/react'
import { Label as LabelPrimitive, Slot as SlotPrimitive } from 'radix-ui'
import * as React from 'react'
import {
  Controller,
  ControllerProps,
  FieldPath,
  FieldValues,
  FormProvider,
  useFormContext,
  useWatch,
} from 'react-hook-form'

import { useOwnName } from '../../../lib/own-name'
import { cn } from '../../../lib/utils/cn'
import type { InputProps } from './input'
import { InputGroupInput, InputGroupTextarea } from './input-group'
import type { TextareaProps } from './textarea'

const Form = FormProvider

type FormFieldContextValue<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = {
  name: TName
}

const FormFieldContext = React.createContext<FormFieldContextValue>({} as FormFieldContextValue)

const FormField = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  ...props
}: ControllerProps<TFieldValues, TName>) => {
  return (
    <FormFieldContext.Provider value={{ name: props.name }}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  )
}

const useFormField = () => {
  const fieldContext = React.useContext(FormFieldContext)
  const itemContext = React.useContext(FormItemContext)
  const { getFieldState, formState } = useFormContext()

  const fieldState = getFieldState(fieldContext.name, formState)

  if (!fieldContext) {
    throw new Error('useFormField should be used within <FormField>')
  }

  const { id, hasField } = itemContext
  const formDescriptionId = `${id}-form-item-description`
  const formMessageId = `${id}-form-item-message`
  // A Field links its own description and error to the control; adding them again would have
  // screen readers read them twice.
  const formDescribedBy = hasField
    ? undefined
    : [formDescriptionId, fieldState.error && formMessageId].filter(Boolean).join(' ')

  return {
    id,
    name: fieldContext.name,
    formItemId: `${id}-form-item`,
    formDescriptionId,
    formMessageId,
    formDescribedBy,
    ...fieldState,
  }
}

type FormItemContextValue = {
  id: string
  /** The item is a ui-sdk `Field`, which links its description and error to the control. */
  hasField?: boolean
}

const FormItemContext = React.createContext<FormItemContextValue>({} as FormItemContextValue)

/** The field's error from react-hook-form, or none outside a `FormField`. */
const useOptionalFieldError = () => {
  const fieldContext = React.useContext(FormFieldContext)
  const form = useFormContext()
  if (!form || !fieldContext?.name) return undefined
  return form.getFieldState(fieldContext.name, form.formState).error
}

/**
 * A ui-sdk `Field`, so the label, description and error connect to a ui-sdk control inside it,
 * which an agent and a screen reader then read with the control.
 */
const FormItem = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { asChild?: boolean }
>(({ asChild, ...props }, ref) => {
  const id = React.useId()
  const error = useOptionalFieldError()

  return (
    <FormItemContext.Provider value={{ id, hasField: !asChild }}>
      {asChild ? (
        <SlotPrimitive.Slot ref={ref} {...props} />
      ) : (
        <Field ref={ref} invalid={error ? true : undefined} {...props} />
      )}
    </FormItemContext.Provider>
  )
})
FormItem.displayName = 'FormItem'

const FormLabel = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & { enableSelection?: boolean }
>(({ className, enableSelection = false, htmlFor, ...props }, ref) => {
  const { error, formItemId } = useFormField()

  return (
    <FieldLabel
      ref={ref}
      htmlFor={htmlFor ?? formItemId}
      {...props}
      className={cn(
        'text-foreground-light text-sm',
        'transition-colors',
        error && '!text-destructive',
        !enableSelection && 'select-none',
        className,
        'leading-normal'
      )}
    />
  )
})
FormLabel.displayName = 'FormLabel'

const FormControl = React.forwardRef<
  React.ElementRef<typeof SlotPrimitive.Slot>,
  React.ComponentPropsWithoutRef<typeof SlotPrimitive.Slot>
>(({ ...props }, ref) => {
  const { error, formItemId, formDescribedBy } = useFormField()
  const child = React.Children.only(props.children)
  const ownName = useOwnName(
    React.isValidElement<{ 'aria-label'?: string; 'aria-labelledby'?: string }>(child)
      ? child.props
      : {}
  )

  return (
    <SlotPrimitive.Slot
      ref={ref}
      id={formItemId}
      {...ownName}
      aria-describedby={formDescribedBy}
      aria-invalid={!!error}
      {...props}
    />
  )
})
FormControl.displayName = 'FormControl'

const FormDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => {
  const { formDescriptionId } = useFormField()

  return (
    <FieldDescription
      ref={ref}
      id={formDescriptionId}
      // Descriptions here can hold lists and links, which a <p> can't contain.
      render={<div />}
      className={cn('text-sm text-foreground-light', className)}
      {...props}
    />
  )
})
FormDescription.displayName = 'FormDescription'

const FormMessage = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, children, ...props }, ref) => {
  const { error, formMessageId } = useFormField()
  const body = error ? String(error?.message) : children

  return (
    <AnimatePresence initial={false}>
      {body ? ( // Only animate if there is a message body
        <motion.div
          key={formMessageId} // Use a unique key to help with animations
          initial={{ opacity: 0, y: -5, height: 0 }} // Start slightly hidden
          animate={{ opacity: 1, y: 0, height: 'auto' }} // Fade in and slide up
          exit={{ opacity: 0, y: -5, height: 0 }} // Fade out and slide back up
          transition={{ duration: 0.15, ease: 'easeInOut' }} // Smooth transition
        >
          {error ? (
            <FieldError
              ref={ref}
              id={formMessageId}
              match
              className={cn('text-sm text-destructive', className)}
              {...props}
            >
              {body}
            </FieldError>
          ) : (
            <p
              ref={ref}
              id={formMessageId}
              className={cn('text-sm text-destructive', className)}
              {...props}
            >
              {body}
            </p>
          )}
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
})

FormMessage.displayName = 'FormMessage'

const FormInputGroupInput = React.forwardRef<HTMLInputElement, InputProps>((props, ref) => {
  const { error, formItemId, formDescribedBy } = useFormField()

  return (
    <InputGroupInput
      ref={ref}
      id={formItemId}
      aria-describedby={formDescribedBy}
      aria-invalid={!!error}
      {...props}
    />
  )
})
FormInputGroupInput.displayName = 'FormInputGroupInput'

const FormInputGroupTextArea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (props, ref) => {
    const { error, formItemId, formDescribedBy } = useFormField()

    return (
      <InputGroupTextarea
        ref={ref}
        id={formItemId}
        aria-describedby={formDescribedBy}
        aria-invalid={!!error}
        {...props}
      />
    )
  }
)
FormInputGroupTextArea.displayName = 'FormInputGroupTextArea'

export {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useFormField,
  FormInputGroupInput,
  FormInputGroupTextArea,
  useWatch,
}
