import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { ResetPasswordForm } from '@/components/interfaces/SignIn/ResetPasswordForm'
import { ForgotPasswordLayout } from '@/components/layouts/SignInLayout/ForgotPasswordLayout'
import { withAuth } from '@/hooks/misc/withAuth'
import { searchEnum, searchString } from '@/lib/search-params'

const ResetPasswordSearchSchema = z.object({
  type: searchEnum(['change']),
  returnTo: searchString(),
})

export const Route = createFileRoute('/_auth/reset-password')({
  validateSearch: ResetPasswordSearchSchema,
  component: ResetPassword,
})

function ResetPassword() {
  return (
    <ForgotPasswordLayout
      heading="Change your password"
      subheading="Welcome back! Choose a new strong password and save it to proceed"
    >
      <ResetPasswordPageWithAuth />
    </ForgotPasswordLayout>
  )
}

function ResetPasswordPage() {
  return (
    <div className="flex flex-col gap-4">
      <ResetPasswordForm />
    </div>
  )
}

const ResetPasswordPageWithAuth = withAuth(ResetPasswordPage)
