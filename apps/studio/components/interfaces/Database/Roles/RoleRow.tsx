import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronUpIcon, KeyRoundIcon, MoreVerticalIcon, TrashIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm, useWatch, type SubmitHandler } from 'react-hook-form'
import { toast } from 'sonner'
import {
  Button,
  cn,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Form,
  FormControl,
  FormField,
  Switch,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'
import * as z from 'zod'

import { ResetRolePasswordDialog } from './ResetRolePasswordDialog'
import { RolePasswordField } from './RolePasswordField'
import { ROLE_PERMISSIONS, SYSTEM_ROLES } from './Roles.constants'
import { DropdownMenuItemTooltip } from '@/components/ui/DropdownMenuItemTooltip'
import { useDatabaseRoleUpdateMutation } from '@/data/database-roles/database-role-update-mutation'
import type { PgRole } from '@/data/database-roles/database-roles-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'

interface RoleRowProps {
  role: PgRole
  disabled?: boolean
  onSelectDelete: (role: string) => void
}

const permissionSchema = z.boolean().optional()
const formSchema = z.object({
  ...Object.keys(ROLE_PERMISSIONS).reduce(
    (acc, key) => ({
      ...acc,
      [key]: permissionSchema,
    }),
    {} as Record<keyof typeof ROLE_PERMISSIONS, z.ZodBoolean>
  ),
  password: z.string(),
})

// The password is never loaded from the role, so the field always starts empty
const getFormValues = (role: PgRole) => ({ ...role, password: '' })

export const RoleRow = ({ role, disabled = false, onSelectDelete }: RoleRowProps) => {
  const isSystemRole = SYSTEM_ROLES.some((name) => name === role.name)
  const canResetPassword = !isSystemRole && role.canLogin
  const { data: project } = useSelectedProjectQuery()
  const [isExpanded, setIsExpanded] = useState(false)
  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false)
  const { mutate: updateDatabaseRole, isPending: isUpdating } = useDatabaseRoleUpdateMutation()
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: getFormValues(role),
  })

  const { reset, formState } = form
  const { isDirty } = formState
  const canLogin = useWatch({ control: form.control, name: 'canLogin' })
  // Only a role that is gaining login here can be given a password
  const canSetPassword = !disabled && !role.canLogin && canLogin

  useEffect(() => {
    reset(getFormValues(role))
  }, [role, reset])

  const onSaveChanges: SubmitHandler<z.infer<typeof formSchema>> = async ({
    password,
    ...values
  }) => {
    if (!project) return console.error('Project is required')

    const changed = Object.fromEntries(
      Object.entries(values).filter(([k, v]) => {
        const key = k as keyof PgRole
        return v !== role[key]
      })
    )
    // An empty password is omitted so the role gains login without one
    const payload =
      !role.canLogin && values.canLogin && password.length > 0 ? { ...changed, password } : changed

    if (Object.keys(payload).length === 0) {
      // No actual changes to persist; avoid sending an empty update payload
      reset(getFormValues(role))
      return
    }

    updateDatabaseRole(
      {
        projectRef: project.ref,
        connectionString: project.connectionString,
        id: role.id,
        payload,
      },
      {
        onSuccess: () => {
          toast.success(`Successfully updated role "${role.name}"`)
          reset({ ...values, password: '' })
        },
      }
    )
  }

  const formId = `role-update-form-${role.id}`

  return (
    <Collapsible
      open={isExpanded}
      className={cn(
        'bg-surface-100',
        'hover:bg-overlay-hover',
        'data-open:bg-selection',
        'border-default hover:border-strong',
        'data-open:border-strong',
        'data-open:pb-px col-span-12 mx-auto',
        '-space-y-px overflow-hidden',
        'border border-t-0 first:border-t first:mt-0! hover:border-t hover:-mt-px shadow-sm transition hover:z-50',
        'first:rounded-tl first:rounded-tr',
        'last:rounded-bl last:rounded-br'
      )}
    >
      <div className={cn('flex items-center relative', !disabled && 'pr-(--card-padding-x)')}>
        <CollapsibleTrigger asChild>
          <button
            id={`collapsible-trigger-${role.id}`}
            type="button"
            tabIndex={0}
            className="group flex w-full items-center justify-between rounded-sm py-3 px-card text-foreground"
            onClick={(event) => {
              event.preventDefault()
              event.stopPropagation()
              setIsExpanded(!isExpanded)
            }}
          >
            <div className="flex items-start space-x-3">
              <ChevronUpIcon
                className="text-border-stronger transition data-open-parent:rotate-0 data-closed-parent:rotate-180"
                strokeWidth={2}
                width={14}
              />
              <div className="space-x-2 flex items-center">
                <p className="text-left text-sm">{role.name}</p>
                <p className="text-left text-sm text-foreground-light">(ID: {role.id})</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {role.activeConnections > 0 && (
                <div className="relative h-2 w-2">
                  <span className="flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-default opacity-75"></span>
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-default opacity-75"></span>
                  </span>
                </div>
              )}
              <p
                className={cn(
                  `text-sm`,
                  role.activeConnections > 0 ? 'text-foreground' : 'text-foreground-light'
                )}
              >
                {role.activeConnections} connections
              </p>
            </div>
          </button>
        </CollapsibleTrigger>
        {!disabled && (
          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <Button
                    className="px-1"
                    icon={<MoreVerticalIcon />}
                    aria-label={`${role.name} actions`}
                  />
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent side="bottom">More options</TooltipContent>
            </Tooltip>
            <DropdownMenuContent side="bottom" align="end" className="w-[160px]">
              <DropdownMenuItemTooltip
                className="gap-x-2"
                disabled={!canResetPassword}
                tooltip={{
                  content: {
                    side: 'left',
                    text: isSystemRole
                      ? `The ${role.name} role is a system role and its password cannot be reset here`
                      : `The ${role.name} role cannot log in. Turn on "User can login" to set a password`,
                  },
                }}
                onClick={(event) => {
                  event.stopPropagation()
                  setIsResetPasswordOpen(true)
                }}
              >
                <KeyRoundIcon size={14} />
                <p>Reset password</p>
              </DropdownMenuItemTooltip>
              <DropdownMenuSeparator />
              <DropdownMenuItemTooltip
                className="gap-x-2"
                disabled={isSystemRole}
                tooltip={{
                  content: {
                    side: 'left',
                    text: `The ${role.name} role is a system role and cannot be deleted`,
                  },
                }}
                onClick={(event) => {
                  event.stopPropagation()
                  onSelectDelete(role.id.toString())
                }}
              >
                <TrashIcon size={14} />
                <p>Delete role</p>
              </DropdownMenuItemTooltip>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      <CollapsibleContent>
        <Form {...form}>
          <form
            id={formId}
            onSubmit={form.handleSubmit(onSaveChanges)}
            className="group border-t border-default bg-surface-100 py-4 px-4 md:px-10 text-foreground"
          >
            <div className="flex flex-col gap-y-2">
              {(Object.keys(ROLE_PERMISSIONS) as (keyof typeof ROLE_PERMISSIONS)[]).map(
                (permission) => (
                  <FormField
                    key={permission}
                    control={form.control}
                    name={permission}
                    disabled={disabled || ROLE_PERMISSIONS[permission].disabled}
                    render={({ field }) => (
                      <FormItemLayout
                        id={`${role.id}-${permission}`}
                        layout="flex"
                        label={ROLE_PERMISSIONS[permission].description}
                      >
                        <FormControl>
                          <Switch
                            id={`${role.id}-${permission}`}
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            disabled={disabled || ROLE_PERMISSIONS[permission].disabled}
                          />
                        </FormControl>
                      </FormItemLayout>
                    )}
                  />
                )
              )}
            </div>
            {canSetPassword && (
              <div className="py-4">
                <RolePasswordField isExistingRole />
              </div>
            )}
            {!disabled && (
              <div className="pt-4 flex items-center gap-x-2 justify-end">
                <Button disabled={!isDirty || isUpdating} onClick={() => reset()}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  type="submit"
                  disabled={!isDirty || isUpdating}
                  loading={isUpdating}
                >
                  Save
                </Button>
              </div>
            )}
          </form>
        </Form>
      </CollapsibleContent>
      <ResetRolePasswordDialog
        role={role}
        open={isResetPasswordOpen}
        onOpenChange={setIsResetPasswordOpen}
      />
    </Collapsible>
  )
}
