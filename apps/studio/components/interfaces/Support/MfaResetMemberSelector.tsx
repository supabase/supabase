import { CheckIcon } from 'lucide-react'
import { useState } from 'react'
import type { UseFormReturn } from 'react-hook-form'
import {
  ComboboxTrigger,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  FormControl,
  FormField,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ScrollArea,
} from 'ui'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'

import type { SupportFormValues } from './SupportForm.schema'
// End of third-party imports

import { useOrganizationMembersQuery } from '@/data/organizations/organization-members-query'
import { useProfile } from '@/lib/profile'

interface MfaResetMemberSelectorProps {
  form: UseFormReturn<SupportFormValues>
  organizationSlug?: string
}

export function MfaResetMemberSelector({ form, organizationSlug }: MfaResetMemberSelectorProps) {
  const [open, setOpen] = useState(false)
  const { profile } = useProfile()
  const { data: members, isPending } = useOrganizationMembersQuery({ slug: organizationSlug })

  // Only members who joined the organization, without the owner who sends the request
  const candidates = (members ?? []).filter(
    (member) =>
      !member.invited_at && !!member.primary_email && member.gotrue_id !== profile?.gotrue_id
  )

  return (
    <FormField
      name="mfaResetMemberEmail"
      control={form.control}
      render={({ field }) => {
        const selected = candidates.find((member) => member.primary_email === field.value)
        return (
          <FormItemLayout layout="vertical" label="Which member needs the MFA reset?">
            <FormControl>
              <Popover open={open} onOpenChange={setOpen} modal={false}>
                <PopoverTrigger asChild>
                  <ComboboxTrigger
                    aria-expanded={open}
                    aria-label="Select a member"
                    data-state={open ? 'open' : 'closed'}
                    disabled={isPending}
                  >
                    {selected ? (
                      <span className="text-foreground">
                        {selected.username} ({selected.primary_email})
                      </span>
                    ) : (
                      <span className="text-foreground-lighter">
                        {isPending ? 'Loading members...' : 'Select a member'}
                      </span>
                    )}
                  </ComboboxTrigger>
                </PopoverTrigger>
                <PopoverContent className="p-0" side="bottom" align="start" sameWidthAsTrigger>
                  <Command>
                    <CommandInput placeholder="Search by name or email" />
                    <CommandList>
                      <CommandEmpty>No members found</CommandEmpty>
                      <CommandGroup>
                        <ScrollArea className={candidates.length > 7 ? 'h-[210px]' : ''}>
                          {candidates.map((member) => (
                            <CommandItem
                              key={member.gotrue_id}
                              value={`${member.username} ${member.primary_email}`}
                              className="cursor-pointer flex items-center justify-between gap-x-2 w-full"
                              onSelect={() => {
                                field.onChange(member.primary_email)
                                setOpen(false)
                              }}
                            >
                              <span className="flex flex-col">
                                <span>{member.username}</span>
                                <span className="text-xs text-foreground-lighter">
                                  {member.primary_email}
                                </span>
                              </span>
                              {field.value === member.primary_email && (
                                <CheckIcon className="text-primary" size={14} strokeWidth={2} />
                              )}
                            </CommandItem>
                          ))}
                        </ScrollArea>
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </FormControl>
          </FormItemLayout>
        )
      }}
    />
  )
}
