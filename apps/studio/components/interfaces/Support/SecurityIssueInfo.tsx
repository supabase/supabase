// End of third-party imports

import { useEffect } from 'react'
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

import { MfaResetMemberSelector } from './MfaResetMemberSelector'
import {
  MFA_RESET_SECURITY_ISSUE,
  SECURITY_ISSUE_OPTIONS,
  type ExtendedSupportCategories,
} from './Support.constants'
import type { SupportFormValues } from './SupportForm.schema'
import { InlineLink } from '@/components/ui/InlineLink'
import { useOrganizationsQuery } from '@/data/organizations/organizations-query'

interface SecurityIssueInfoProps {
  form: UseFormReturn<SupportFormValues>
  category: ExtendedSupportCategories
}

export function SecurityIssueInfo({ form, category }: SecurityIssueInfoProps) {
  const [securityIssueType, organizationSlug] = useWatch({
    control: form.control,
    name: ['securityIssueType', 'organizationSlug'],
  })
  const { data: organizations } = useOrganizationsQuery()
  const isOwner =
    organizations?.find((organization) => organization.slug === organizationSlug)?.is_owner ?? false
  const options = SECURITY_ISSUE_OPTIONS.filter((option) => !option.ownerOnly || isOwner)

  // Only owners can ask for an MFA reset of a member, so clear it if the organization changes
  useEffect(() => {
    if (!isOwner && securityIssueType === MFA_RESET_SECURITY_ISSUE) {
      form.setValue('securityIssueType', '')
      form.setValue('mfaResetMemberEmail', '')
    }
  }, [form, isOwner, securityIssueType])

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
                      {field.value ? options.find((o) => o.value === field.value)?.label : null}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {options.map((option) => (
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

      {securityIssueType === MFA_RESET_SECURITY_ISSUE && (
        <>
          <MfaResetMemberSelector form={form} organizationSlug={organizationSlug} />
          <Admonition type="default" title="The member must also contact us">
            We only reset MFA after the member confirms the request. Ask them to email{' '}
            <InlineLink href="mailto:support@supabase.com">support@supabase.com</InlineLink> from
            the email address of their Supabase account.
          </Admonition>
        </>
      )}

      {securityIssueType === 'Vulnerability' && (
        <Admonition type="default" title="Report vulnerabilities on HackerOne">
          We handle vulnerability reports through our{' '}
          <InlineLink href="https://hackerone.com/supabase">HackerOne program</InlineLink>. If you
          cannot use HackerOne, you can submit this form.
        </Admonition>
      )}

      {securityIssueType === 'Pentest' && (
        <Admonition type="default" title="Send this notice before you start the test">
          Read our{' '}
          <InlineLink href="https://supabase.com/docs/guides/security/security-testing">
            security testing policy
          </InlineLink>{' '}
          to see what you can test.
        </Admonition>
      )}
    </div>
  )
}
