// =====================================================================
// Edge Function: Structured Error Handling Example
// =====================================================================
// Demonstrates best practices for error handling in Supabase Edge Functions:
//   1. Typed error classes with status codes
//   2. Consistent JSON error response shape
//   3. RLS-friendly: errors don't leak internal info
//   4. Correlation IDs for log tracing
//   5. Retry-safe: idempotent operations marked explicitly
// =====================================================================

import { serve } from 'https://deno.land/std@0.208.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// ---------------------------------------------------------------------
// CORS
// ---------------------------------------------------------------------
// Preflight and actual responses must both carry the origin header, and the
// allow-list has to cover the headers a Supabase browser client sends.
const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
}

// ---------------------------------------------------------------------
// Typed error hierarchy
// ---------------------------------------------------------------------
class AppError extends Error {
  constructor(
    public status: number,
    message: string,
    public code: string,
    public retryable: boolean = false
  ) {
    super(message)
  }
}

class ValidationError extends AppError {
  constructor(message: string) { super(400, message, 'VALIDATION_ERROR', false) }
}

class AuthError extends AppError {
  constructor(message: string = 'Unauthorized') { super(401, message, 'AUTH_ERROR', false) }
}

class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden') { super(403, message, 'FORBIDDEN', false) }
}

class NotFoundError extends AppError {
  constructor(resource: string) { super(404, `${resource} not found`, 'NOT_FOUND', false) }
}

class ConflictError extends AppError {
  constructor(message: string) { super(409, message, 'CONFLICT', false) }
}

class DownstreamError extends AppError {
  constructor(message: string, retryable: boolean = true) {
    super(502, message, 'DOWNSTREAM_ERROR', retryable)
  }
}

class RateLimitError extends AppError {
  constructor(retryAfterSec: number = 60) {
    super(429, 'Rate limit exceeded', 'RATE_LIMIT', true)
    this.retryAfterSec = retryAfterSec
  }
  retryAfterSec: number
}

// Validate UUID syntax only. Do not restrict the version/variant nibbles:
// UUIDv7 and fixed example IDs such as 00000000-0000-0000-0000-000000000001
// are valid organization identifiers in the companion schema.
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// ---------------------------------------------------------------------
// Consistent error response writer
// ---------------------------------------------------------------------
function errorResponse(error: unknown, requestId: string): Response {
  const err = error instanceof AppError
    ? error
    : new DownstreamError('Internal server error')

  const body = {
    error: {
      code: err.code,
      message: err.message,
      retryable: err.retryable,
      request_id: requestId,
      // Never include stack traces or internal details in production responses
    },
  }

  const headers: Record<string, string> = {
    ...corsHeaders,
    'Content-Type': 'application/json',
    'X-Request-Id': requestId,
  }
  if (err.retryable) headers['Retry-After'] = '30'
  if (error instanceof RateLimitError) headers['Retry-After'] = String(error.retryAfterSec)

  // IMPORTANT: log full error server-side, but return sanitized response
  console.error(`[${requestId}] request failed`, error)

  return new Response(JSON.stringify(body), { status: err.status, headers })
}

// ---------------------------------------------------------------------
// Example handler that uses RLS + proper errors
// ---------------------------------------------------------------------
serve(async (req: Request) => {
  const requestId = crypto.randomUUID()

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders })
  }

  try {
    // 1. Parse and validate
    if (req.method !== 'POST') throw new ValidationError('Only POST supported')

    let body: unknown
    try {
      body = await req.json()
    } catch {
      throw new ValidationError('Request body must be valid JSON')
    }
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      throw new ValidationError('Request body must be a JSON object')
    }
    const { organization_id, payload } = body as Record<string, unknown>
    if (!organization_id) throw new ValidationError('organization_id is required')
    if (!payload) throw new ValidationError('payload is required')
    // Reject malformed UUIDs up front instead of letting a permanent 22P02
    // database error be reported as retryable.
    if (typeof organization_id !== 'string' || !UUID_RE.test(organization_id)) {
      throw new ValidationError('organization_id must be a UUID')
    }

    // 2. Auth - extract user from auth header
    const authHeader = req.headers.get('Authorization')
    if (!authHeader?.startsWith('Bearer ')) throw new AuthError()
    const jwt = authHeader.slice(7)

    // 3. Create Supabase client (forward the caller's JWT for RLS enforcement)
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )

    // Resolve the authenticated user so owner_user_id references a real
    // auth.users(id) instead of a hard-coded placeholder.
    const { data: userData, error: userError } = await supabase.auth.getUser(jwt)
    if (userError) {
      // With the non-throwing client, an Auth HTTP 503 surfaces as
      // AuthRetryableFetchError. Do not turn a temporary Auth outage into a
      // 401 that makes clients discard a perfectly valid session.
      const status = (userError as { status?: number }).status
      const retryableAuthFailure =
        status === undefined || status === 502 || status === 503 || status === 504
      if (retryableAuthFailure) {
        throw new DownstreamError('Authentication service unavailable')
      }
      throw new AuthError('Invalid or expired token')
    }
    if (!userData?.user) throw new AuthError('Invalid or expired token')

    // 4. Insert - RLS will reject if org_id doesn't match JWT claim
    const { data, error } = await supabase
      .from('tenant_data')
      .insert({ organization_id, payload, owner_user_id: userData.user.id })
      .select()
      .maybeSingle()

    if (error) {
      // Map Postgrest/PostgreSQL error codes to our error classes.
      // Permanent database errors must NOT be marked retryable.
      switch (error.code) {
        case 'PGRST116': throw new NotFoundError('tenant row')
        case 'PGRST117': throw new ForbiddenError('RLS policy denied access')
        // insufficient_privilege: RLS denied the insert
        case '42501': throw new ForbiddenError('RLS policy denied access')
        case '23505': throw new ConflictError('Duplicate key violation')
        // invalid_text_representation and friends: the request is malformed
        case '22P02':
        case '23503':
        case '23514':
          throw new ValidationError('Invalid data for tenant_data')
        default: throw new DownstreamError('Database error', false)
      }
    }

    return new Response(
      JSON.stringify({ ok: true, data, request_id: requestId }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
          'X-Request-Id': requestId,
        },
      }
    )
  } catch (e: unknown) {
    return errorResponse(e, requestId)
  }
})
