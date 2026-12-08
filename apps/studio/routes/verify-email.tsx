import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { SupportEmailVerification } from '@/components/interfaces/SupportEmailVerification/SupportEmailVerification'
import { buildStudioPageTitle } from '@/lib/page-title'
import { searchString } from '@/lib/search-params'

const VerifyEmailSearchSchema = z.object({
  token: searchString(),
})

export const Route = createFileRoute('/verify-email')({
  validateSearch: VerifyEmailSearchSchema,
  component: VerifyEmailPage,
})

const PAGE_TITLE = buildStudioPageTitle({ section: 'Email Verification', brand: 'Supabase' })

function VerifyEmailPage() {
  return (
    <>
      <title>{PAGE_TITLE}</title>
      <SupportEmailVerification />
    </>
  )
}
