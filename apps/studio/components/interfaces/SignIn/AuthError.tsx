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

function getProviderName(authError: SupabaseAuthError) {
  const rawProvider = extractCustomProviderFromMessage(authError?.message)
  return PROVIDER_NAME[rawProvider?.toLowerCase() ?? ''] ?? 'your provider'
}

export const AuthError = () => {
  const authError = useAuthError()

  const isVerificationError =
    isAuthImplicitGrantRedirectError(authError) &&
    authError.details?.code === 'provider_email_needs_verification'

  if (!authError) return null

  if (isVerificationError) {
    const provider = getProviderName(authError)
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

  return <AlertError error={authError} subject="Error while signing in" />
}
