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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetSection,
  SheetTitle,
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
  const resetPasswordDescription = isSystemRole
    ? 'System role passwords cannot be reset here.'
    : 'Enable login in Role permissions first.'
  const resetDescriptionId = `role-reset-description-${role.id}`
  const deleteDescriptionId = `role-delete-description-${role.id}`

  const formId = `role-update-form-${role.id}`

  return (
    <>
      <Sheet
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
            {role.name} <span className="text-foreground-lighter">(ID: {role.id})</span>
          </TableCell>
          <TableCell className="text-right tabular-nums">
            <StateDot
              variant={role.activeConnections > 0 ? 'success' : 'default'}
              isPulsing={role.activeConnections > 0}
              className={role.activeConnections === 0 ? '[&>:first-child]:opacity-40' : undefined}
            >
              {role.activeConnections}
            </StateDot>
          </TableCell>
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
                <DropdownMenuContent side="bottom" align="end" className="w-60">
                  <DropdownMenuItem
                    className="items-start data-disabled:opacity-100 data-disabled:text-foreground-muted"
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
                          {resetPasswordDescription}
                        </p>
                      )}
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="items-start data-disabled:opacity-100 data-disabled:text-foreground-muted"
                    disabled={isSystemRole}
                    aria-label="Delete"
                    aria-describedby={isSystemRole ? deleteDescriptionId : undefined}
                    onSelect={() => onSelectDelete(role.id.toString())}
                  >
                    <TrashIcon size={14} className="mt-0.5 shrink-0 text-destructive" />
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
        <SheetContent
          size="lg"
          className="flex flex-col gap-0"
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            rowRef.current?.focus()
          }}
        >
          <SheetHeader>
            <SheetTitle>Role permissions</SheetTitle>
            <SheetDescription className="wrap-anywhere">{role.name}</SheetDescription>
          </SheetHeader>
          <Form {...form}>
            <form
              id={formId}
              onSubmit={form.handleSubmit(onSaveChanges)}
              className="min-h-0 grow overflow-auto"
            >
              <SheetSection className="space-y-4">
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
                {canSetPassword && <RolePasswordField isExistingRole layout="vertical" />}
              </SheetSection>
            </form>
          </Form>
          <SheetFooter>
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
                  Save changes
                </Button>
              </>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>
      <DiscardChangesConfirmationDialog {...modalProps} />
      <ResetRolePasswordDialog
        role={role}
        open={isResetPasswordOpen}
        onOpenChange={setIsResetPasswordOpen}
      />
    </>
  )
}
