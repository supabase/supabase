import { zodResolver } from '@hookform/resolvers/zod'
import { EyeIcon, EyeOffIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogSection,
  DialogTitle,
  Form,
  FormControl,
  FormField,
  Input,
} from 'ui'
import { Input as InputWithActions } from 'ui-patterns/DataInputs/Input'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'
import { z } from 'zod'

import PasswordConditionsHelper from '@/components/interfaces/SignIn/PasswordConditionsHelper'
import { DiscardChangesConfirmationDialog } from '@/components/ui-patterns/Dialogs/DiscardChangesConfirmationDialog'
import { useSetPasswordMutation } from '@/data/profile/profile-set-password-mutation'
import { useConfirmOnClose } from '@/hooks/ui/useConfirmOnClose'
import { passwordValidation } from '@/lib/password-validation'

const FormSchema = z.object({ password: passwordValidation })
type FormValues = z.infer<typeof FormSchema>

const defaultValues: FormValues = { password: '' }

export const AddPasswordModal = ({
  email,
  onClose,
  onComplete,
}: {
  email: string
  onClose: () => void
  onComplete?: () => void
}) => {
  const formId = useId()
  const emailInputId = useId()
  const [passwordHidden, setPasswordHidden] = useState(true)

  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues,
    mode: 'onChange',
  })
  const { isDirty } = form.formState
  const { confirmOnClose, handleOpenChange, modalProps } = useConfirmOnClose({
    checkIsDirty: () => isDirty,
    onClose,
  })
  const password = useWatch({ control: form.control, name: 'password' })

  const { mutate: setPassword, isPending } = useSetPasswordMutation({
    onSuccess: () => {
      toast.success('Password added successfully')
      onComplete?.()
      onClose()
    },
  })

  const onSubmit = (values: FormValues) => setPassword({ password: values.password })

  return (
    <>
      <Dialog open onOpenChange={handleOpenChange}>
        <DialogContent>
          <DialogHeader className="border-b">
            <DialogTitle>Add password</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form id={formId} onSubmit={form.handleSubmit(onSubmit)}>
              <DialogSection className="flex flex-col gap-y-4">
                <FormItemLayout
                  isReactForm={false}
                  id={emailInputId}
                  label="Email"
                  description="Adding a password lets you sign in with this email address"
                >
                  <Input id={emailInputId} disabled value={email} />
                </FormItemLayout>

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItemLayout label="Password">
                      <FormControl>
                        <InputWithActions
                          id="password"
                          type={passwordHidden ? 'password' : 'text'}
                          placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                          disabled={isPending}
                          autoComplete="new-password"
                          actions={
                            <Button
                              icon={passwordHidden ? <EyeIcon /> : <EyeOffIcon />}
                              aria-label={passwordHidden ? 'Show password' : 'Hide password'}
                              className="w-7"
                              onClick={() => setPasswordHidden((prev) => !prev)}
                            />
                          }
                          {...field}
                        />
                      </FormControl>
                    </FormItemLayout>
                  )}
                />

                <PasswordConditionsHelper password={password} />
              </DialogSection>

              <DialogFooter>
                <Button disabled={isPending} onClick={confirmOnClose}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit" loading={isPending} disabled={isPending}>
                  Add password
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      <DiscardChangesConfirmationDialog {...modalProps} />
    </>
  )
}
