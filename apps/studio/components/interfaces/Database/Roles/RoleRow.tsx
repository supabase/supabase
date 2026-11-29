import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronRightIcon, KeyRoundIcon, MoreVerticalIcon, TrashIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm, useWatch, type SubmitHandler } from 'react-hook-form'
import { toast } from 'sonner'
import {
  Button,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  Form,
  FormControl,
  FormField,
  Switch,
  TableCell,
  TableRow,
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

  const {
    reset,
    formState: { isDirty },
  } = form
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
    <>
      <TableRow data-state={isExpanded ? 'selected' : undefined}>
        <TableCell className="p-0 whitespace-normal">
          <Button
            type="button"
            variant="text"
            aria-expanded={isExpanded}
            aria-controls={isExpanded ? formId : undefined}
            className="h-auto w-full text-sm justify-start gap-2 px-4 py-2 text-left whitespace-normal"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <ChevronRightIcon
              aria-hidden
              className={cn('shrink-0 text-foreground-muted', isExpanded && 'rotate-90')}
              size={14}
            />
            <span className="min-w-0 wrap-anywhere">
              {role.name} <span className="text-foreground-lighter">(ID: {role.id})</span>
            </span>
          </Button>
        </TableCell>
        <TableCell className="text-right tabular-nums">{role.activeConnections}</TableCell>
        <TableCell>
          {!disabled && (
            <DropdownMenu>
              <Tooltip>
                <TooltipTrigger asChild>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="text"
                      size="tiny"
                      icon={<MoreVerticalIcon />}
                      aria-label={`${role.name} actions`}
                    />
                  </DropdownMenuTrigger>
                </TooltipTrigger>
                <TooltipContent side="bottom">More options</TooltipContent>
              </Tooltip>
              <DropdownMenuContent side="bottom" align="end" className="w-[160px]">
                <DropdownMenuItemTooltip
                  className="space-x-2"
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
                  <KeyRoundIcon size="14" strokeWidth={2} />
                  <p>Reset password</p>
                </DropdownMenuItemTooltip>
                <DropdownMenuItemTooltip
                  className="space-x-2"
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
                  <TrashIcon className="text-red-800" size="14" strokeWidth={2} />
                  <p>Delete</p>
                </DropdownMenuItemTooltip>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </TableCell>
      </TableRow>
      {isExpanded && (
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={3} className="whitespace-normal p-0">
            <Form {...form}>
              <form
                id={formId}
                onSubmit={form.handleSubmit(onSaveChanges)}
                className="space-y-4 bg-surface-100 p-4 sm:p-6"
              >
                <div className="space-y-3">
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
                                aria-label={ROLE_PERMISSIONS[permission].description}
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
                {canSetPassword && <RolePasswordField isExistingRole layout="vertical" />}
                {!disabled && (
                  <div className="flex items-center justify-end gap-2">
                    <Button type="button" disabled={!isDirty || isUpdating} onClick={() => reset()}>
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
          </TableCell>
        </TableRow>
      )}
      <ResetRolePasswordDialog
        role={role}
        open={isResetPasswordOpen}
        onOpenChange={setIsResetPasswordOpen}
      />
    </>
  )
}
