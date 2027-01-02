import { zodResolver } from '@hookform/resolvers/zod'
import { getRouteApi, useNavigate } from '@tanstack/react-router'
import { EyeIcon, EyeOffIcon } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import {
  Button,
  cn,
  Form,
  FormControl,
  FormField,
  Separator,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'
import { z } from 'zod'

import PasswordConditionsHelper from './PasswordConditionsHelper'
import { captureCriticalError } from '@/lib/error-reporting'
import { auth, getReturnToPath } from '@/lib/gotrue'
import { navigateToUrl } from '@/lib/navigation'
import { passwordValidation } from '@/lib/password-validation'

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  password: passwordValidation,
})

const recoveryPasswordSchema = z.object({
  currentPassword: z.string().optional(),
  password: passwordValidation,
})

type FormData = z.infer<typeof passwordSchema>

const routeApi = getRouteApi('/_auth/reset-password')

export const ResetPasswordForm = () => {
  const navigate = useNavigate()
  const type = routeApi.useSearch({ shouldThrow: false, select: (search) => search.type })
  const requireCurrentPassword = type === 'change'

  const [showConditions, setShowConditions] = useState(false)
  const [passwordHidden, setPasswordHidden] = useState(true)
  const [currentPasswordHidden, setCurrentPasswordHidden] = useState(true)

  const form = useForm<FormData>({
    resolver: zodResolver(requireCurrentPassword ? passwordSchema : recoveryPasswordSchema),
    defaultValues: { password: '', currentPassword: '' },
    mode: 'onChange',
  })

  const password = useWatch({ control: form.control, name: 'password' })

  const onResetPassword = async (data: FormData) => {
    const toastId = toast.loading('Saving password...')
    const { error } = await auth.updateUser({
      password: data.password,
      ...(requireCurrentPassword ? { current_password: data.currentPassword } : {}),
    })

    if (!error) {
      toast.success('Password saved successfully!', { id: toastId })

      // logout all other sessions after changing password
      await auth.signOut({ scope: 'others' })
      await navigateToUrl(navigate, getReturnToPath('/organizations'))
    } else {
      toast.error(`Failed to save password: ${error.message}`, { id: toastId })
      captureCriticalError(error, 'reset password')
    }
  }

  return (
    <Form {...form}>
      <form method="POST" onSubmit={form.handleSubmit(onResetPassword)} className="space-y-4 pt-4">
        {requireCurrentPassword && (
          <FormField
            control={form.control}
            name="currentPassword"
            render={({ field }) => (
              <FormItemLayout label="Current password">
                <FormControl>
                  <Input
                    id="currentPassword"
                    type={currentPasswordHidden ? 'password' : 'text'}
                    placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                    disabled={form.formState.isSubmitting}
                    actions={
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            icon={currentPasswordHidden ? <EyeIcon /> : <EyeOffIcon />}
                            className="w-7"
                            onClick={() => setCurrentPasswordHidden((prev) => !prev)}
                            aria-label={
                              currentPasswordHidden
                                ? 'Show current password'
                                : 'Hide current password'
                            }
                            // Tooltip repeats the label; screen readers would read it twice
                            aria-describedby={undefined}
                          />
                        </TooltipTrigger>
                        <TooltipContent side="bottom">
                          {currentPasswordHidden
                            ? 'Show current password'
                            : 'Hide current password'}
                        </TooltipContent>
                      </Tooltip>
                    }
                    {...field}
                    onBlur={() => {
                      field.onBlur()
                      setCurrentPasswordHidden(true)
                    }}
                  />
                </FormControl>
              </FormItemLayout>
            )}
          />
        )}
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItemLayout label="Password">
              <FormControl>
                <Input
                  id="password"
                  type={passwordHidden ? 'password' : 'text'}
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  disabled={form.formState.isSubmitting}
                  onFocus={() => setShowConditions(true)}
                  autoComplete="new-password"
                  actions={
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          icon={passwordHidden ? <EyeIcon /> : <EyeOffIcon />}
                          className="w-7"
                          onClick={() => setPasswordHidden((prev) => !prev)}
                          aria-label={passwordHidden ? 'Show password' : 'Hide Password'}
                          // Tooltip repeats the label; screen readers would read it twice
                          aria-describedby={undefined}
                        />
                      </TooltipTrigger>
                      <TooltipContent side="bottom">
                        {passwordHidden ? 'Show password' : 'Hide Password'}
                      </TooltipContent>
                    </Tooltip>
                  }
                  {...field}
                  onBlur={() => {
                    field.onBlur()
                    setPasswordHidden(true)
                  }}
                />
              </FormControl>
            </FormItemLayout>
          )}
        />

        <div
          className={cn(
            showConditions ? 'max-h-[500px]' : 'max-h-0',
            'transition-all duration-400 overflow-y-hidden'
          )}
        >
          <PasswordConditionsHelper password={password} />
        </div>

        <Separator className="bg-border" />

        <Button
          variant="primary"
          block
          type="submit"
          size="medium"
          disabled={form.formState.isSubmitting}
          loading={form.formState.isSubmitting}
        >
          Save new password
        </Button>
      </form>
    </Form>
  )
}
