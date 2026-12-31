import type { EmailOtpType } from '@supabase/supabase-js'
import { defineEventHandler, getQuery, getRequestURL, sendRedirect } from 'h3'

import { createSupabaseServerClient } from '@/registry/default/clients/nuxtjs/server/supabase/client'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const token_hash = query.token_hash as string | null
  const type = query.type as EmailOtpType | null
  const origin = getRequestURL(event).origin
  const next = safeNextPath(query.next, origin)

  if (token_hash && type) {
    const supabase = createSupabaseServerClient(event)

    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash,
    })

    if (!error) {
      return sendRedirect(event, next)
    } else {
      return sendRedirect(event, `/auth/error?error=${encodeURIComponent(error.message)}`)
    }
  }

  return sendRedirect(event, `/auth/error?error=${encodeURIComponent('No token hash or type')}`)
})

// `next` can be a full URL from the email template's `{{ .RedirectTo }}`.
// Only a path on this app's origin is kept, so `//example.com` falls back to `/`.
function safeNextPath(value: unknown, origin: string) {
  if (typeof value !== 'string') return '/'
  const path = value.startsWith(`${origin}/`) ? value.slice(origin.length) : value
  if (!path.startsWith('/')) return '/'

  try {
    const url = new URL(path, origin)
    const result = `${url.pathname}${url.search}${url.hash}`
    // Dot segments can normalize into a protocol-relative path, such as `/x/..//evil.com`
    return url.origin === origin && !result.startsWith('//') ? result : '/'
  } catch {
    return '/'
  }
}
