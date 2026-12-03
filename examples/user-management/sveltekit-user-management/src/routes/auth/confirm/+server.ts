// src/routes/auth/confirm/+server.js
import type { EmailOtpType } from '@supabase/supabase-js'
import { redirect } from '@sveltejs/kit'

import type { RequestHandler } from './$types'

export const GET: RequestHandler = async ({ url, locals: { supabase } }) => {
  const token_hash = url.searchParams.get('token_hash')
  const type = url.searchParams.get('type') as EmailOtpType | null
  // Keep "next" only when it points to this site
  const target = URL.parse(url.searchParams.get('next') ?? '/account', url.origin)
  const next =
    target &&
    ['http:', 'https:'].includes(target.protocol) &&
    target.host === url.host &&
    !target.pathname.startsWith('//')
      ? `${target.pathname}${target.search}${target.hash}`
      : '/account'

  if (token_hash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash })
    if (!error) {
      redirect(303, next)
    }
  }

  // return the user to an error page with some instructions
  redirect(303, '/auth/error')
}
