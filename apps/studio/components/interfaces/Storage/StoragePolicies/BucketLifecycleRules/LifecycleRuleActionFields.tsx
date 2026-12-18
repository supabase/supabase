import type { ReactNode } from 'react'
import { useWatch, type Control, type ControllerRenderProps } from 'react-hook-form'
import {
  FormControl,
  FormField,
  FormInputGroupInput,
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  Switch,
} from 'ui'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'

import { toFieldValue, type RuleFormValues } from './LifecycleRuleSheet.schema'

type NumberFieldName = 'noncurrentDays' | 'newerNoncurrentVersions' | 'daysAfterInitiation'

const NumberAddonInput = ({
  field,
  unit,
  placeholder,
}: {
  field: ControllerRenderProps<RuleFormValues, NumberFieldName>
  unit: string
  placeholder?: string
}) => (
  <FormControl>
    <InputGroup>
      <FormInputGroupInput
        name={field.name}
        ref={field.ref}
        onBlur={field.onBlur}
        type="number"
        inputMode="numeric"
        placeholder={placeholder}
        value={field.value}
        onChange={(e) => field.onChange(toFieldValue(e.target.value))}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupText>{unit}</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  </FormControl>
)

interface ActionSectionProps {
  control: Control<RuleFormValues>
  name: 'expireNoncurrentVersions' | 'abortIncompleteMultipartUploads'
  label: string
  apiField: string
  description: string
  /** Off when this is the only action the rule can have, so it is always on. */
  isToggleable: boolean
  children: ReactNode
}

const ActionSection = ({
  control,
  name,
  label,
  apiField,
  description,
  isToggleable,
  children,
}: ActionSectionProps) => {
  const isOn = useWatch({ control, name })

  return (
    <div className="flex flex-col gap-y-4">
      {isToggleable ? (
        <FormField
          control={control}
          name={name}
          render={({ field }) => (
            <FormItemLayout
              layout="flex-row-reverse"
              label={
                <>
                  {label} <code className="text-xs ml-1">{apiField}</code>
                </>
              }
              description={description}
            >
              <FormControl>
                <Switch aria-label={label} checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
            </FormItemLayout>
          )}
        />
      ) : (
        <div className="flex flex-col gap-y-0.5">
          <p className="text-sm text-foreground">
            {label} <code className="text-xs ml-1">{apiField}</code>
          </p>
          <p className="text-sm text-foreground-lighter">{description}</p>
        </div>
      )}
      {isOn && children}
    </div>
  )
}

interface LifecycleRuleActionFieldsProps {
  control: Control<RuleFormValues>
  showNoncurrentVersionExpiration: boolean
  showAbortIncompleteMultipartUpload: boolean
}

export const LifecycleRuleActionFields = ({
  control,
  showNoncurrentVersionExpiration,
  showAbortIncompleteMultipartUpload,
}: LifecycleRuleActionFieldsProps) => {
  const isToggleable = showNoncurrentVersionExpiration && showAbortIncompleteMultipartUpload

  return (
    <>
      {showNoncurrentVersionExpiration && (
        <ActionSection
          control={control}
          name="expireNoncurrentVersions"
          label="Expire noncurrent versions"
          apiField="noncurrent_version_expiration"
          description="Deletes versions that have been replaced or deleted"
          isToggleable={isToggleable}
        >
          <FormField
            control={control}
            name="noncurrentDays"
            render={({ field }) => (
              <FormItemLayout
                layout="vertical"
                label="Noncurrent days"
                labelOptional={<code className="text-xs">noncurrent_days</code>}
                description="Days after a version becomes noncurrent before it expires"
              >
                <NumberAddonInput field={field} unit="days" />
              </FormItemLayout>
            )}
          />
          <FormField
            control={control}
            name="newerNoncurrentVersions"
            render={({ field }) => (
              <FormItemLayout
                layout="vertical"
                label="Newer noncurrent versions"
                labelOptional={<code className="text-xs">newer_noncurrent_versions</code>}
                description="Keeps this many of the newest noncurrent versions, whatever their age. Leave blank to expire every version past the age."
              >
                <NumberAddonInput field={field} unit="versions" placeholder="—" />
              </FormItemLayout>
            )}
          />
        </ActionSection>
      )}

      {showAbortIncompleteMultipartUpload && (
        <ActionSection
          control={control}
          name="abortIncompleteMultipartUploads"
          label="Abort incomplete multipart uploads"
          apiField="abort_incomplete_multipart_upload"
          description="Deletes the uploaded parts of multipart uploads that were never completed"
          isToggleable={isToggleable}
        >
          <FormField
            control={control}
            name="daysAfterInitiation"
            render={({ field }) => (
              <FormItemLayout
                layout="vertical"
                label="Days after initiation"
                labelOptional={<code className="text-xs">days_after_initiation</code>}
                description="Days after an upload starts before it is aborted, if still incomplete"
              >
                <NumberAddonInput field={field} unit="days" />
              </FormItemLayout>
            )}
          />
        </ActionSection>
      )}
    </>
  )
}
