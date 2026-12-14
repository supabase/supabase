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
  constructor(resource: string) { super(404, ${resource} not found, 'NOT_FOUND', false) }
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

// ---------------------------------------------------------------------
// Consistent error response writer
// ---------------------------------------------------------------------
function errorResponse(error: unknown, requestId: string): Response {
  const isAppError = error instanceof AppError
  const err = isAppError ? error : new DownstreamError('Internal server error')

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
    'Content-Type': 'application/json',
    'X-Request-Id': requestId,
  }
  if (err.retryable) headers['Retry-After'] = '30'
  if (error instanceof RateLimitError) headers['Retry-After'] = String(error.retryAfterSec)

  // IMPORTANT: log full error server-side, but return sanitized response
  console.error([] :, error)

  return new Response(JSON.stringify(body), { status: err.status, headers })
}

// ---------------------------------------------------------------------
// Example handler that uses RLS + proper errors
// ---------------------------------------------------------------------
serve(async (req: Request) => {
  const requestId = crypto.randomUUID()

  // CORS
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': '*' } })
  }

  try {
    // 1. Parse and validate
    if (req.method !== 'POST') throw new ValidationError('Only POST supported')
    const body = await req.json()
    const { organization_id, payload } = body
    if (!organization_id) throw new ValidationError('organization_id is required')
    if (!payload) throw new ValidationError('payload is required')

    // 2. Auth - extract user from auth header
    const authHeader = req.headers.get('Authorization')
    if (!authHeader?.startsWith('Bearer ')) throw new AuthError()
    const jwt = authHeader.slice(7)

    // 3. Create Supabase client (uses JWT for RLS enforcement)
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: Bearer  } } }
    )

    // 4. Insert - RLS will reject if org_id doesn't match JWT claim
    const { data, error } = await supabase
      .from('tenant_data')
      .insert({ organization_id, payload, owner_user_id: '00000000-0000-0000-0000-000000000001' })
      .select()
      .maybeSingle()

    if (error) {
      // Map Postgrest error codes to our error classes
      switch (error.code) {
        case 'PGRST116': throw new NotFoundError('tenant row')
        case 'PGRST117': throw new ForbiddenError('RLS policy denied access')
        case '23505': throw new ConflictError('Duplicate key violation')
        default: throw new DownstreamError(Database error: )
      }
    }

    return new Response(
      JSON.stringify({ ok: true, data, request_id: requestId }),
      { headers: { 'Content-Type': 'application/json', 'X-Request-Id': requestId } }
    )
  } catch (e: unknown) {
    return errorResponse(e, requestId)
  }
})