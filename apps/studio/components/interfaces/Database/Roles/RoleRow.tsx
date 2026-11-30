import { zodResolver } from '@hookform/resolvers/zod'
import { KeyRoundIcon, MoreVerticalIcon, TrashIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useForm, useWatch, type SubmitHandler } from 'react-hook-form'
import { toast } from 'sonner'
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Form,
  FormControl,
  FormField,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogSection,
  DialogSectionSeparator,
  DialogTitle,
  Switch,
  TableCell,
  TableRow,
} from 'ui'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'
import * as z from 'zod'

import { ResetRolePasswordDialog } from './ResetRolePasswordDialog'
import { RolePasswordField } from './RolePasswordField'
import { ROLE_PERMISSIONS, SYSTEM_ROLES } from './Roles.constants'
import { isSupabaseManagedRole } from './Roles.utils'
import { DiscardChangesConfirmationDialog } from '@/components/ui-patterns/Dialogs/DiscardChangesConfirmationDialog'
import { StateDot } from '@/components/ui/StateDot'
import { useDatabaseRoleUpdateMutation } from '@/data/database-roles/database-role-update-mutation'
import type { PgRole } from '@/data/database-roles/database-roles-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useConfirmOnClose } from '@/hooks/ui/useConfirmOnClose'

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
  const isManagedRole = isSupabaseManagedRole(role)
  const isSystemRole = SYSTEM_ROLES.some((name) => name === role.name)
  const canResetPassword = !isSystemRole && role.canLogin
  const { data: project } = useSelectedProjectQuery()
  const [isEditorOpen, setIsEditorOpen] = useState(false)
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
          setIsEditorOpen(false)
        },
      }
    )
  }

  const { confirmOnClose, handleOpenChange, modalProps } = useConfirmOnClose({
    checkIsDirty: () => isDirty,
    onClose: () => {
      reset()
      setIsEditorOpen(false)
    },
  })

  const rowRef = useRef<HTMLTableRowElement>(null)
  const resetDescriptionId = `role-reset-description-${role.id}`
  const deleteDescriptionId = `role-delete-description-${role.id}`

  const formId = `role-update-form-${role.id}`

  return (
    <>
      <Dialog
        open={isEditorOpen}
        onOpenChange={(open) => {
          if (open) setIsEditorOpen(true)
          else if (!isUpdating) handleOpenChange(open)
        }}
      >
        <TableRow
          ref={rowRef}
          tabIndex={0}
          aria-haspopup="dialog"
          className="cursor-pointer focus-inset"
          onClick={(event) => {
            if (
              event.target instanceof Element &&
              event.currentTarget.contains(event.target) &&
              !event.target.closest('button')
            ) {
              setIsEditorOpen(true)
            }
          }}
          onKeyDown={(event) => {
            if (
              event.target === event.currentTarget &&
              (event.key === 'Enter' || event.key === ' ')
            ) {
              event.preventDefault()
              setIsEditorOpen(true)
            }
          }}
        >
          <TableCell className="whitespace-normal wrap-anywhere">
            <StateDot
              variant={role.activeConnections > 0 ? 'success' : 'default'}
              isPulsing={role.activeConnections > 0}
              className={
                role.activeConnections === 0 ? 'gap-x-3 [&>:first-child]:opacity-40' : 'gap-x-3'
              }
            >
              {role.name}
            </StateDot>
          </TableCell>
          <TableCell className="pr-0 text-right tabular-nums">{role.activeConnections}</TableCell>
          <TableCell className="text-right">
            {!disabled && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="tiny"
                    icon={<MoreVerticalIcon />}
                    aria-label={`${role.name} actions`}
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="bottom" align="end" className="w-auto min-w-48 max-w-56">
                  {role.canLogin && (
                    <DropdownMenuItem
                      className="items-start gap-x-2"
                      disabled={!canResetPassword}
                      aria-label="Reset password"
                      aria-describedby={!canResetPassword ? resetDescriptionId : undefined}
                      onSelect={() => setIsResetPasswordOpen(true)}
                    >
                      <KeyRoundIcon size={14} className="mt-0.5 shrink-0" />
                      <div>
                        <span>Reset password</span>
                        {!canResetPassword && (
                          <p id={resetDescriptionId} className="text-xs text-foreground-light">
                            System role passwords cannot be reset here.
                          </p>
                        )}
                      </div>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    className="items-start gap-x-2"
                    disabled={isSystemRole}
                    aria-label="Delete"
                    aria-describedby={isSystemRole ? deleteDescriptionId : undefined}
                    onSelect={() => onSelectDelete(role.id.toString())}
                  >
                    <TrashIcon size={14} className="mt-0.5 shrink-0" />
                    <div>
                      <span>Delete</span>
                      {isSystemRole && (
                        <p id={deleteDescriptionId} className="text-xs text-foreground-light">
                          System roles cannot be deleted.
                        </p>
                      )}
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </TableCell>
        </TableRow>
        <DialogContent
          size="small"
          className="flex max-h-[90dvh] flex-col"
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            rowRef.current?.focus()
          }}
        >
          <DialogHeader className="shrink-0">
            <DialogTitle>Role permissions</DialogTitle>
            <DialogDescription className="wrap-anywhere">
              {role.name} <span className="text-foreground-lighter">(ID: {role.id})</span>
              {disabled && !isManagedRole && (
                <span className="mt-2 block">
                  You need additional permissions to edit this role.
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogSectionSeparator />
          <Form {...form}>
            <form
              id={formId}
              onSubmit={form.handleSubmit(onSaveChanges)}
              className="min-h-0 grow overflow-auto"
            >
              <DialogSection className="space-y-4">
                {(Object.keys(ROLE_PERMISSIONS) as (keyof typeof ROLE_PERMISSIONS)[]).map(
                  (permission) => (
                    <FormField
                      key={permission}
                      control={form.control}
                      name={permission}
                      render={({ field }) => (
                        <FormItemLayout
                          id={`${role.id}-${permission}`}
                          layout="flex"
                          label={ROLE_PERMISSIONS[permission].description}
                          description={
                            !disabled && permission === 'isSuperuser'
                              ? 'Superuser access can’t be changed here.'
                              : undefined
                          }
                        >
                          <FormControl>
                            <Switch
                              id={`${role.id}-${permission}`}
                              aria-label={ROLE_PERMISSIONS[permission].description}
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              disabled={
                                disabled || ROLE_PERMISSIONS[permission].disabled || isUpdating
                              }
                            />
                          </FormControl>
                        </FormItemLayout>
                      )}
                    />
                  )
                )}
                {disabled && isManagedRole && (
                  <p className="text-sm text-foreground-light">
                    You can’t edit permissions managed by Supabase.
                  </p>
                )}
                {canSetPassword && <RolePasswordField isExistingRole layout="vertical" />}
              </DialogSection>
            </form>
          </Form>
          <DialogFooter className="shrink-0">
            {disabled ? (
              <Button type="button" onClick={confirmOnClose}>
                Close
              </Button>
            ) : (
              <>
                <Button type="button" disabled={isUpdating} onClick={confirmOnClose}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  type="submit"
                  form={formId}
                  disabled={!isDirty || isUpdating}
                  loading={isUpdating}
                >
                  Save
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <DiscardChangesConfirmationDialog {...modalProps} />
      <ResetRolePasswordDialog
        role={role}
        open={isResetPasswordOpen}
        onOpenChange={setIsResetPasswordOpen}
      />
    </>
  )
}
