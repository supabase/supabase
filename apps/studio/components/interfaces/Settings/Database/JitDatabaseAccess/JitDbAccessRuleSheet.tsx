import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo, useRef } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import {
  Badge,
  Button,
  Form,
  FormControl,
  FormField,
  ScrollArea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'
import { z } from 'zod'

import type {
  JitExpiryMode,
  JitMemberOption,
  JitUserRuleDraft,
  SheetMode,
} from './JitDbAccess.types'
import {
  createDraft,
  createEmptyGrant,
  draftFromRule,
  getAssignableJitRoleOptions,
  getInvalidIpRangeRows,
  getJitRolesWithoutLogin,
  mapJitMembersToUserRules,
  serializeDraftRolesForGrantMutation,
} from './JitDbAccess.utils'
import { JitDbAccessInfo } from './JitDbAccessInfo'
import { JitDbAccessRoleGrantFields } from './JitDbAccessRoleGrantFields'
import { JitDbAccessRolePickerNote } from './JitDbAccessRolePickerNote'
import { DiscardChangesConfirmationDialog } from '@/components/ui-patterns/Dialogs/DiscardChangesConfirmationDialog'
import { AlertError } from '@/components/ui/AlertError'
import { InlineLink } from '@/components/ui/InlineLink'
import { useDatabaseRolesQuery } from '@/data/database-roles/database-roles-query'
import { useJitDbAccessGrantMutation } from '@/data/jit-db-access/jit-db-access-grant-mutation'
import { useJitDbAccessMembersQuery } from '@/data/jit-db-access/jit-db-access-members-query'
import { useJitDbAccessStatusQuery } from '@/data/jit-db-access/jit-db-access-status-query'
import { useProjectMembersQuery } from '@/data/projects/project-members-query'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useConfirmOnClose } from '@/hooks/ui/useConfirmOnClose'
import { useProfile } from '@/lib/profile'

const grantSchema = z.object({
  roleId: z.string(),
  enabled: z.boolean(),
  branchesOnly: z.boolean(),
  expiryMode: z.custom<JitExpiryMode>(),
  hasExpiry: z.boolean(),
  expiry: z.string(),
  ipRanges: z.array(z.object({ value: z.string() })),
})

function createJitRuleSchema(mode: SheetMode, membersWithRules: Set<string>) {
  return z
    .object({
      memberId: z.string().min(1, 'Select a member.'),
      grants: z.array(grantSchema),
    })
    .superRefine((data, ctx) => {
      if (mode === 'add' && membersWithRules.has(data.memberId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['memberId'],
          message:
            'This member already has an access rule. Edit their existing rule from the list.',
        })
      }

      const enabledGrantCount = data.grants.filter((g) => g.enabled).length
      if (enabledGrantCount === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['grants'],
          message: 'Select at least one role.',
        })
        return
      }

      data.grants.forEach((grant, grantIndex) => {
        if (!grant.enabled) return

        const invalidCidrs = new Set(getInvalidIpRangeRows(grant.ipRanges))

        grant.ipRanges.forEach((ipRange, ipRangeIndex) => {
          const value = ipRange.value.trim()
          if (value.length === 0 || !invalidCidrs.has(value)) return

          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['grants', grantIndex, 'ipRanges', ipRangeIndex, 'value'],
            message: 'Please enter a valid CIDR range',
          })
        })
      })
    })
}

interface JitDbAccessRuleSheetProps {
  memberOptions: JitMemberOption[]
  membersWithRules: Set<string>
  availableMembersForAddCount: number
}

/**
 * [Joshen] Form schema can be further refactored to simplify
 * It's weird that we're rendering the role options based on the form, when it's just based on
 * the available database roles - should decouple
 */

const { useQueryState, useQueryStates } = createQueryHooks('/project/$ref/database/settings')

export function JitDbAccessRuleSheet(props: JitDbAccessRuleSheetProps) {
  const [isViewingOwnAccess, setViewingOwnAccess] = useQueryState('jit_view')
  const { can: canManage } = useAsyncCheckPermissionsV2(FGA_PERMISSIONS.PROJECT.DATABASE_JIT_WRITE)

  if (isViewingOwnAccess) {
    return <JitDbAccessReadOnlySheet onClose={() => void setViewingOwnAccess(null)} />
  }
  if (!canManage) return null
  return <JitDbAccessRuleFormSheet {...props} />
}

function JitDbAccessReadOnlySheet({ onClose }: { onClose: () => void }) {
  const projectRef = useProjectRef()
  const { profile } = useProfile()
  const { data, error, isPending } = useJitDbAccessStatusQuery({ projectRef })

  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent
        showClose={false}
        size="default"
        className="flex h-full w-full max-w-full flex-col gap-0 sm:w-[560px]! sm:max-w-[560px]"
      >
        <SheetHeader>
          <SheetTitle>Member access rule</SheetTitle>
          <SheetDescription>Your database roles and access expiry</SheetDescription>
        </SheetHeader>
        <ScrollArea className="flex-1">
          <div className="flex flex-col gap-y-8 py-6">
            <div className="px-5 sm:px-6">
              <p className="mb-2 text-sm text-foreground-light">Member</p>
              <p className="text-sm">{profile?.primary_email}</p>
            </div>
            {isPending && (
              <p className="px-5 text-sm text-foreground-lighter sm:px-6">Loading access rule...</p>
            )}
            {error && (
              <AlertError
                className="mx-5 sm:mx-6"
                projectRef={projectRef}
                subject="Failed to retrieve member access status"
                error={error}
              />
            )}
            {data && !error && (
              <>
                {data.user_roles.length > 0 ? (
                  <JitDbAccessInfo roles={data.user_roles} />
                ) : (
                  <p className="px-5 text-sm text-foreground-lighter sm:px-6">
                    You don’t have database token access. Contact your project’s owner or
                    administrator to request access.
                  </p>
                )}
              </>
            )}
          </div>
        </ScrollArea>
        <SheetFooter className="mt-auto w-full border-t py-4">
          <Button onClick={onClose}>Close</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function JitDbAccessRuleFormSheet({
  memberOptions,
  membersWithRules,
  availableMembersForAddCount,
}: JitDbAccessRuleSheetProps) {
  const projectRef = useProjectRef()
  const { profile } = useProfile()
  const { data: project } = useSelectedProjectQuery()

  const [{ jit_new: isNewRuleFlag, jit_edit: ruleIdToEdit = null }, setRuleQuery] = useQueryStates([
    'jit_new',
    'jit_edit',
  ])
  const isNewRule = isNewRuleFlag === true

  // [Joshen] API uses DATABASE_JIT_WRITE atm to check against read access as well
  // Opting to stay consistent, unless API changes to use DATABASE_JIT_READ
  const { can: canUpdateJitDbAccess } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.DATABASE_JIT_WRITE
  )

  const { data: databaseRoles, isSuccess: isSuccessDatabaseRoles } = useDatabaseRolesQuery({
    projectRef,
    connectionString: project?.connectionString,
  })
  const roleOptions = useMemo(() => getAssignableJitRoleOptions(databaseRoles), [databaseRoles])
  const roleIds = useMemo(() => roleOptions.map((role) => role.id), [roleOptions])
  const rolesWithoutLogin = useMemo(() => getJitRolesWithoutLogin(databaseRoles), [databaseRoles])

  const { data: jitMembers, isSuccess: isSuccessJitMembers } = useJitDbAccessMembersQuery(
    { projectRef },
    { enabled: canUpdateJitDbAccess }
  )
  const { data: projectMembers, isSuccess: isSuccessProjectMembers } = useProjectMembersQuery({
    projectRef,
  })
  const users = useMemo(
    () => mapJitMembersToUserRules(jitMembers, projectMembers, roleOptions),
    [jitMembers, projectMembers, roleOptions]
  )
  const user = users.find((x) => x.id === ruleIdToEdit)
  const mode: SheetMode = user ? 'edit' : 'add'

  const isDataReady = isSuccessDatabaseRoles && isSuccessJitMembers && isSuccessProjectMembers
  const open = isNewRule || (!!ruleIdToEdit && !!user)

  const defaultValues = !isNewRule && !!user ? draftFromRule(user, roleIds) : createDraft(roleIds)
  const FormSchema = useMemo(
    () => createJitRuleSchema(mode, membersWithRules),
    [mode, membersWithRules]
  )
  const form = useForm<JitUserRuleDraft>({
    defaultValues,
    resolver: zodResolver(FormSchema),
  })
  const baselineRef = useRef(defaultValues)
  const grants = useWatch({ control: form.control, name: 'grants' })
  // An assigned role that has since lost login stays in the draft, so the note must not call it hidden
  const hiddenRoles = rolesWithoutLogin.filter(
    (name) => !grants.some((grant) => grant.roleId === name)
  )

  const onCloseSheet = () => {
    void setRuleQuery(null)
  }

  const {
    confirmOnClose,
    handleOpenChange,
    modalProps: closeConfirmationModalProps,
  } = useConfirmOnClose({
    checkIsDirty: () => form.formState.isDirty,
    onClose: onCloseSheet,
  })

  const { mutate: grantUserAccess, isPending: isSubmitting } = useJitDbAccessGrantMutation({
    onSuccess: () => {
      toast.success(mode === 'edit' ? 'Member access rule updated' : 'Member access rule created')
      onCloseSheet()
    },
    onError: (error) => {
      toast.error(
        `Failed to ${mode === 'edit' ? 'update' : 'create'} member access rule: ${error.message}`
      )
    },
  })

  const updateGrant = (
    roleId: string,
    updater: (grant: JitUserRuleDraft['grants'][number]) => JitUserRuleDraft['grants'][number]
  ) => {
    const nextGrants = grants.map((grant) => (grant.roleId === roleId ? updater(grant) : grant))
    form.setValue('grants', nextGrants, { shouldDirty: true })
  }

  const handleSaveRule = (data: z.infer<typeof FormSchema>) => {
    if (!projectRef) return console.error('Project ref is required')

    const roles = serializeDraftRolesForGrantMutation(data)
    if (roles.length === 0) return

    grantUserAccess({ projectRef, userId: data.memberId, roles })
  }

  useEffect(() => {
    if (!!ruleIdToEdit && isDataReady && !user) {
      toast('Member access rule could not be found')
      void setRuleQuery({ jit_edit: undefined })
    }
  }, [isDataReady, ruleIdToEdit, setRuleQuery, user])

  useEffect(() => {
    if (open && isDataReady) {
      baselineRef.current = defaultValues
      form.reset(defaultValues)
    }
    // oxlint-disable-next-line react/exhaustive-deps
  }, [open, isDataReady])

  // A role can become eligible while the sheet is open, for example after enabling login in another
  // tab. Add it to the draft without resetting the edits that are already there.
  useEffect(() => {
    if (!open || !isDataReady) return
    const currentGrants = form.getValues('grants')
    const newRoleIds = roleIds.filter((id) => !currentGrants.some((grant) => grant.roleId === id))
    if (newRoleIds.length === 0) return
    const newGrants = newRoleIds.map(createEmptyGrant)
    form.setValue('grants', [...currentGrants, ...newGrants])
    // Move the baseline too, so reverting a later edit doesn't leave the form looking dirty
    baselineRef.current = {
      ...baselineRef.current,
      grants: [...baselineRef.current.grants, ...newGrants],
    }
    form.reset(baselineRef.current, { keepValues: true, keepDirty: true })
  }, [open, isDataReady, roleIds, form])

  return (
    <>
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent
          showClose={false}
          size="default"
          className="flex h-full w-full max-w-full flex-col gap-0 sm:w-[560px]! sm:max-w-[560px]"
        >
          <SheetHeader>
            <SheetTitle>
              {mode === 'edit' ? 'Edit member access rule' : 'New member access rule'}
            </SheetTitle>
            <SheetDescription className="sr-only">
              Choose which database roles this member can use and when their access expires.
            </SheetDescription>
          </SheetHeader>

          <Form {...form}>
            <ScrollArea className="flex-1 max-h-[calc(100vh-116px)]">
              <div className="space-y-8 px-5 py-6 sm:px-6">
                <FormField
                  control={form.control}
                  name="memberId"
                  render={({ field }) => (
                    <FormItemLayout layout="vertical" label="Member">
                      <FormControl>
                        <Select
                          value={field.value}
                          disabled={
                            mode === 'edit' || (mode === 'add' && availableMembersForAddCount === 0)
                          }
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select a member" />
                          </SelectTrigger>
                          <SelectContent>
                            {memberOptions.map((member) => (
                              <SelectItem key={member.id} value={member.id}>
                                <span className="inline-flex items-center gap-x-2">
                                  <span>
                                    {member.name ? (
                                      <>
                                        {member.name}{' '}
                                        <span className="text-foreground-lighter">
                                          ({member.email})
                                        </span>
                                      </>
                                    ) : (
                                      member.email
                                    )}
                                  </span>
                                  {member.id === profile?.gotrue_id && <Badge>You</Badge>}
                                </span>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>

                      {mode === 'add' && availableMembersForAddCount === 0 && (
                        <p className="mt-2 text-foreground-lighter">
                          All project members already have access rules. Edit an existing rule from
                          the table above.
                        </p>
                      )}
                    </FormItemLayout>
                  )}
                />

                <FormField
                  control={form.control}
                  name="grants"
                  render={() => (
                    <FormItemLayout
                      layout="vertical"
                      label="Roles and settings"
                      description={
                        <>
                          Use{' '}
                          {/* New tab so following the link doesn't discard a rule that is being edited */}
                          <InlineLink
                            href={`/project/${projectRef}/database/roles`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            custom Postgres roles
                          </InlineLink>{' '}
                          with narrow permissions to limit what each member can do in the database.
                        </>
                      }
                    >
                      <div className="flex flex-col gap-y-3">
                        {grants.length > 0 && (
                          <div className="overflow-hidden rounded-md border">
                            {grants.map((grant, index) => (
                              <div key={grant.roleId} className={index > 0 ? 'border-t' : ''}>
                                <JitDbAccessRoleGrantFields
                                  control={form.control}
                                  grantIndex={index}
                                  role={{ id: grant.roleId, label: grant.roleId }}
                                  grant={grant}
                                  onChange={(next) => updateGrant(grant.roleId, () => next)}
                                />
                              </div>
                            ))}
                          </div>
                        )}
                        {grants.length === 0 && hiddenRoles.length === 0 && (
                          <Admonition
                            type="note"
                            description="No assignable roles found."
                            className="bg-background"
                          />
                        )}
                        <JitDbAccessRolePickerNote
                          projectRef={projectRef}
                          rolesWithoutLogin={hiddenRoles}
                        />
                      </div>
                    </FormItemLayout>
                  )}
                />
              </div>
            </ScrollArea>
          </Form>

          <SheetFooter className="mt-auto w-full border-t py-4">
            <Button onClick={confirmOnClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={form.handleSubmit(handleSaveRule)}
              loading={isSubmitting}
            >
              {mode === 'edit' ? 'Save rule' : 'Create rule'}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      <DiscardChangesConfirmationDialog {...closeConfirmationModalProps} />
    </>
  )
}
