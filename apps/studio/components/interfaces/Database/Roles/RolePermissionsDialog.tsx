import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm, useWatch, type SubmitHandler } from 'react-hook-form'
import { toast } from 'sonner'
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogSection,
  DialogSectionSeparator,
  DialogTitle,
  Form,
  FormControl,
  FormField,
  Switch,
} from 'ui'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'
import * as z from 'zod'

import { RolePasswordField } from './RolePasswordField'
import { ROLE_PERMISSIONS } from './Roles.constants'
import { isSupabaseManagedRole } from './Roles.utils'
import { DiscardChangesConfirmationDialog } from '@/components/ui-patterns/Dialogs/DiscardChangesConfirmationDialog'
import { useDatabaseRoleUpdateMutation } from '@/data/database-roles/database-role-update-mutation'
import type { PgRole } from '@/data/database-roles/database-roles-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useConfirmOnClose } from '@/hooks/ui/useConfirmOnClose'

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

interface RolePermissionsDialogProps {
  role: PgRole
  open: boolean
  disabled?: boolean
  onRestoreFocus?: () => void
  onOpenChange: (open: boolean) => void
}

export const RolePermissionsDialog = ({
  role,
  open,
  disabled = false,
  onRestoreFocus,
  onOpenChange,
}: RolePermissionsDialogProps) => {
  const isManagedRole = isSupabaseManagedRole(role)
  const { data: project } = useSelectedProjectQuery()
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
          onOpenChange(false)
        },
      }
    )
  }

  const { confirmOnClose, handleOpenChange, modalProps } = useConfirmOnClose({
    checkIsDirty: () => isDirty,
    onClose: () => {
      reset()
      onOpenChange(false)
    },
  })

  const formId = `role-update-form-${role.id}`

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (nextOpen) onOpenChange(true)
          else if (!isUpdating) handleOpenChange(nextOpen)
        }}
      >
        <DialogContent
          size="small"
          className="flex max-h-[90dvh] flex-col"
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            onRestoreFocus?.()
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
    </>
  )
}
