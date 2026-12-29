import {
  isAuthImplicitGrantRedirectError,
  type AuthError as SupabaseAuthError,
} from '@supabase/auth-js'
import { useAuthError } from 'common'
import { motion } from 'motion/react'
import { Admonition } from 'ui-patterns/Admonition'

import { AlertError } from '@/components/ui/AlertError'

const PROVIDER_NAME: Record<string, string> = {
  anthropic: 'Claude',
}

function extractCustomProviderFromMessage(message: string): string | undefined {
  return message.match(/custom:([\w-]+)/i)?.[1]
}

function getProviderName(authError: SupabaseAuthError | null) {
  if (!authError) return undefined
  const rawProvider = extractCustomProviderFromMessage(authError?.message)
  return PROVIDER_NAME[rawProvider?.toLowerCase() ?? ''] ?? 'your provider'
}

export const AuthenticationError = () => {
  const authError = useAuthError()
  const provider = getProviderName(authError)

  const isVerificationError =
    isAuthImplicitGrantRedirectError(authError) &&
    authError.details?.code === 'provider_email_needs_verification'

  const isEmailExistsError =
    isAuthImplicitGrantRedirectError(authError) && authError.details?.code === 'email_exists'

  if (!authError) return null

  if (isVerificationError) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full"
      >
        <Admonition
          type="success"
          title="Check your email"
          description={`We sent a confirmation email to finish signing up with ${provider}. It expires in 10 minutes.`}
        />
      </motion.div>
    )
  }

  if (isEmailExistsError) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full"
      >
        <Admonition
          type="default"
          title="An account already exists with this email"
          description={`Sign in with your existing method, then connect ${provider} in your account security settings.`}
        />
      </motion.div>
    )
  }

  // Redirect errors carry the GoTrue code in `details`, not on the error itself
  const errorCode = isAuthImplicitGrantRedirectError(authError)
    ? authError.details?.code
    : authError.code

  return <AlertError error={authError} errorCode={errorCode} subject="Error while signing in" />
}
