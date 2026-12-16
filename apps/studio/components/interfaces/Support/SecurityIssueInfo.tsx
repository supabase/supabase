// End of third-party imports

import type { UseFormReturn } from 'react-hook-form'
import { useWatch } from 'react-hook-form'
import {
  FormControl,
  FormField,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'

import { SECURITY_ISSUE_OPTIONS, type ExtendedSupportCategories } from './Support.constants'
import type { SupportFormValues } from './SupportForm.schema'
import { InlineLink } from '@/components/ui/InlineLink'

interface SecurityIssueInfoProps {
  form: UseFormReturn<SupportFormValues>
  category: ExtendedSupportCategories
}

export function SecurityIssueInfo({ form, category }: SecurityIssueInfoProps) {
  const securityIssueType = useWatch({ control: form.control, name: 'securityIssueType' })

  if (category !== 'Security') return null

  return (
    <div className="flex flex-col gap-y-4">
      <FormField
        name="securityIssueType"
        control={form.control}
        render={({ field }) => {
          const { ref: _ref, ...fieldWithoutRef } = field
          return (
            <FormItemLayout layout="vertical" label="What type of security issue is it?">
              <FormControl>
                <Select
                  {...fieldWithoutRef}
                  defaultValue={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger
                    data-support-field="securityIssueType"
                    className="w-full"
                    aria-label="Select a security issue type"
                  >
                    <SelectValue placeholder="Select a security issue type">
                      {field.value
                        ? SECURITY_ISSUE_OPTIONS.find((o) => o.value === field.value)?.label
                        : null}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {SECURITY_ISSUE_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                          <span className="block text-xs text-foreground-lighter">
                            {option.description}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </FormControl>
            </FormItemLayout>
          )
        }}
      />

      {securityIssueType === 'Vulnerability' && (
        <Admonition type="default" title="Report vulnerabilities on HackerOne">
          We handle vulnerability reports through our{' '}
          <InlineLink href="https://hackerone.com/supabase">HackerOne program</InlineLink>. If you
          cannot use HackerOne, you can submit this form.
        </Admonition>
      )}

      {securityIssueType === 'Pentest' && (
        <Admonition type="default" title="You do not need our approval to test your own project">
          Read our{' '}
          <InlineLink href="https://supabase.com/docs/guides/security/security-testing">
            security testing policy
          </InlineLink>{' '}
          before you start.
        </Admonition>
      )}
    </div>
  )
}
