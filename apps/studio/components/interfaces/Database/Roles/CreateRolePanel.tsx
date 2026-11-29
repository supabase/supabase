import { zodResolver } from '@hookform/resolvers/zod'
import { SubmitHandler, useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import {
  Button,
  Form,
  FormControl,
  FormField,
  Separator,
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetSection,
  SheetTitle,
  Switch,
} from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'
import z from 'zod'

import { RolePasswordField } from './RolePasswordField'
import { ROLE_PERMISSIONS } from './Roles.constants'
import { DiscardChangesConfirmationDialog } from '@/components/ui-patterns/Dialogs/DiscardChangesConfirmationDialog'
import { useDatabaseRoleCreateMutation } from '@/data/database-roles/database-role-create-mutation'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useConfirmOnClose } from '@/hooks/ui/useConfirmOnClose'

interface CreateRolePanelProps {
  visible: boolean
  onClose: () => void
}

const FormSchema = z.object({
  name: z.string().trim().min(1, 'You must provide a name').default(''),
  isSuperuser: z.boolean().default(false),
  canLogin: z.boolean().default(false),
  canCreateRole: z.boolean().default(false),
  canCreateDb: z.boolean().default(false),
  isReplicationRole: z.boolean().default(false),
  canBypassRls: z.boolean().default(false),
  password: z.string().default(''),
})

const initialValues = {
  name: '',
  isSuperuser: false,
  canLogin: false,
  canCreateRole: false,
  canCreateDb: false,
  isReplicationRole: false,
  canBypassRls: false,
  password: '',
}

const privileges = Object.keys(ROLE_PERMISSIONS) as (keyof typeof ROLE_PERMISSIONS)[]

export const CreateRolePanel = ({ visible, onClose }: CreateRolePanelProps) => {
  const formId = 'create-new-role'

  const { data: project } = useSelectedProjectQuery()

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: initialValues,
  })

  const { mutate: createDatabaseRole, isPending: isCreating } = useDatabaseRoleCreateMutation({
    onSuccess: (_, vars) => {
      toast.success(`Successfully created new role: ${vars.payload.name}`)
      handleClose()
    },
  })

  const canLogin = useWatch({ control: form.control, name: 'canLogin' })

  const onSubmit: SubmitHandler<z.infer<typeof FormSchema>> = async ({ password, ...values }) => {
    if (!project) return console.error('Project is required')
    // An empty password is omitted so the role is created without one
    const shouldSetPassword = values.canLogin && password.length > 0
    createDatabaseRole({
      projectRef: project.ref,
      connectionString: project.connectionString,
      payload: shouldSetPassword ? { ...values, password } : values,
    })
  }

  const handleClose = () => {
    onClose()
    form.reset(initialValues)
  }

  const { isDirty } = form.formState
  const { confirmOnClose, handleOpenChange, modalProps } = useConfirmOnClose({
    checkIsDirty: () => isDirty,
    onClose: handleClose,
  })

  return (
    <Sheet open={visible} onOpenChange={(open) => !isCreating && handleOpenChange(open)}>
      <SheetContent size="lg" className="flex flex-col gap-0" aria-describedby={undefined}>
        <SheetHeader>
          <SheetTitle>Create role</SheetTitle>
        </SheetHeader>
        <Form {...form}>
          <form
            id={formId}
            className="min-h-0 grow overflow-auto"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <SheetSection>
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItemLayout layout="horizontal" label="Name">
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                  </FormItemLayout>
                )}
              />
            </SheetSection>
            <Separator />
            <SheetSection className="space-y-4">
              <h3 className="text-sm font-medium">Role privileges</h3>
              {privileges.map((key) => {
                const permission = ROLE_PERMISSIONS[key]
                return (
                  <FormField
                    key={key}
                    control={form.control}
                    name={key}
                    render={({ field }) => (
                      <FormItemLayout
                        layout="flex"
                        label={permission.description}
                        description={
                          permission.grant_by_dashboard
                            ? undefined
                            : 'This privilege cannot be granted in the Dashboard.'
                        }
                      >
                        <FormControl>
                          <Switch
                            aria-label={permission.description}
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            disabled={!permission.grant_by_dashboard}
                          />
                        </FormControl>
                      </FormItemLayout>
                    )}
                  />
                )
              })}
            </SheetSection>
            {canLogin && (
              <>
                <Separator />
                <SheetSection>
                  <RolePasswordField />
                </SheetSection>
              </>
            )}
          </form>
        </Form>
        <SheetFooter>
          <Button type="button" disabled={isCreating} onClick={confirmOnClose}>
            Cancel
          </Button>
          <Button
            form={formId}
            type="submit"
            variant="primary"
            disabled={isCreating || !isDirty}
            loading={isCreating}
          >
            Create role
          </Button>
        </SheetFooter>
        <DiscardChangesConfirmationDialog {...modalProps} />
      </SheetContent>
    </Sheet>
  )
}
