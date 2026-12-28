import * as jose from 'jsr:@panva/jose@6'
import { emitLog, logInternal } from './logging.ts'
import { startMemoryPressureLoop } from './memory-pressure.ts'
import { handleMetricsRequest } from './metrics.ts'

logInternal('main', 'info', 'main function started')
startMemoryPressureLoop()

addEventListener('unhandledrejection', (ev) => {
  // Without preventDefault(), a floating rejection destroys the main worker and the process exits.
  // Sync throws inside timer callbacks are still fatal; wrap them in try/catch.
  ev.preventDefault()
  logInternal('main', 'error', 'unhandled promise rejection in main worker', ev.reason)
})

const MAX_WORKER_RETRIES = 3

const JWT_SECRET = Deno.env.get('JWT_SECRET')
const SUPABASE_JWKS = parseJwks(Deno.env.get('SUPABASE_JWKS'))
const LOCAL_JWKS = SUPABASE_JWKS ? jose.createLocalJWKSet(SUPABASE_JWKS) : null
const VERIFY_JWT = Deno.env.get('VERIFY_JWT') === 'true'
const SUPABASE_PUBLIC_URL = Deno.env.get('SUPABASE_PUBLIC_URL')
const JWT_ISSUER = Deno.env.get('JWT_ISSUER')
const mcpResourcePath = '/.well-known/oauth-protected-resource/mcp'

type AuthFailure = {
  code: RequestErrors
  message?: string
}

type FunctionFailure = {
  code: RequestErrors
  message: string
  status: number
}

export enum RequestErrors {
  InvalidLegacyJWT = 'UNAUTHORIZED_LEGACY_JWT',
  InvalidAsymmetricJWT = 'UNAUTHORIZED_ASYMMETRIC_JWT',
  InvalidTokenFormat = 'UNAUTHORIZED_INVALID_JWT_FORMAT',
  UnsupportedTokenAlgorithm = 'UNAUTHORIZED_UNSUPPORTED_TOKEN_ALGORITHM',
  MissingAuthHeader = 'UNAUTHORIZED_NO_AUTH_HEADER',
  NotFound = 'NOT_FOUND',
  BootError = 'BOOT_ERROR',
  EdgeFunctionError = 'EDGE_FUNCTION_ERROR',
  IdleTimeout = 'IDLE_TIMEOUT',
  WorkerResourceLimit = 'WORKER_RESOURCE_LIMIT',
  WorkerUnavailable = 'WORKER_UNAVAILABLE',
  WorkerReclaimed = 'WORKER_RECLAIMED',
  WorkerRequestCancelled = 'WORKER_REQUEST_CANCELLED',
  WorkerError = 'WORKER_ERROR',
  InvalidResponseStatusCode = 'INVALID_RESPONSE_STATUS_CODE',
}

// Errors from this router stay readable from browsers, as on the platform.
// Function responses keep the function's own CORS headers.
const ERROR_CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey',
  'Access-Control-Expose-Headers': 'sb-error-code',
}

function getFunctionErrorResponse({ code, message, status }: FunctionFailure): Response {
  return Response.json(
    { code, message },
    {
      status,
      headers: {
        ...ERROR_CORS_HEADERS,
        'sb-error-code': code,
      },
    }
  )
}

function onError(e: unknown): Response {
  const ref = crypto.randomUUID()
  logInternal('main', 'error', `unhandled error in request handler (ref: ${ref})`, e)
  return getFunctionErrorResponse({
    code: RequestErrors.BootError,
    message: `Internal Server Error (ref: ${ref})`,
    status: 503,
  })
}

function handleWorkerResponse(response: Response): Response {
  if (response.status < 500) return response

  const headers = new Headers(response.headers)
  headers.set('sb-error-code', RequestErrors.EdgeFunctionError)

  const exposedHeaders = (headers.get('Access-Control-Expose-Headers') ?? '')
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean)
  if (!exposedHeaders.some((name) => name.toLowerCase() === 'sb-error-code')) {
    exposedHeaders.push('sb-error-code')
  }
  headers.set('Access-Control-Expose-Headers', exposedHeaders.join(', '))

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

function resolveRuntimeError(e: unknown): FunctionFailure {
  // These error classes are supplied by Edge Runtime, rather than stock Deno.
  if (e instanceof Deno.errors.InvalidWorkerCreation) {
    return {
      code: RequestErrors.BootError,
      message: 'Function failed to start (please check logs)',
      status: 503,
    }
  }
  // Before v1.80.0, resource exhaustion also surfaced as WorkerRequestCancelled.
  const ResourceLimitError =
    Deno.errors.WorkerResourceExhausted ?? Deno.errors.WorkerRequestCancelled
  if (e instanceof ResourceLimitError) {
    return {
      code: RequestErrors.WorkerResourceLimit,
      message: 'Function failed due to not having enough compute resources (please check logs)',
      status: 546,
    }
  }
  if (Deno.errors.WorkerUnavailable && e instanceof Deno.errors.WorkerUnavailable) {
    return {
      code: RequestErrors.WorkerUnavailable,
      message: 'No worker was available to start the function. Try again later.',
      status: 503,
    }
  }
  if (Deno.errors.WorkerReclaimed && e instanceof Deno.errors.WorkerReclaimed) {
    return {
      code: RequestErrors.WorkerReclaimed,
      message: 'The runtime stopped the worker while it was handling the request.',
      status: 503,
    }
  }
  if (e instanceof Deno.errors.WorkerRequestCancelled) {
    return {
      code: RequestErrors.WorkerRequestCancelled,
      message: 'The runtime cancelled the request without reporting a cause.',
      status: 503,
    }
  }
  if (e instanceof Deno.errors.WorkerRequestIdleTimeout) {
    return {
      code: RequestErrors.IdleTimeout,
      message: 'Request idle timeout limit (150s) reached',
      status: 504,
    }
  }
  // No dedicated runtime error class exists for invalid response statuses.
  // The Response constructor throws directly here or inside the user worker.
  if (
    (e instanceof RangeError || e instanceof Deno.errors.InvalidWorkerResponse) &&
    e.message.includes('is not equal to 101 and outside the range [200, 599]')
  ) {
    return {
      code: RequestErrors.InvalidResponseStatusCode,
      message: 'Function returned an invalid HTTP status code (please check logs)',
      status: 500,
    }
  }
  if (
    e instanceof Deno.errors.WorkerAlreadyRetired ||
    e instanceof Deno.errors.InvalidWorkerResponse
  ) {
    return {
      code: RequestErrors.WorkerError,
      message: 'Function exited due to an error (please check logs)',
      status: 500,
    }
  }
  return { code: RequestErrors.EdgeFunctionError, message: 'Internal Server Error', status: 500 }
}

// NOTE:(kallebysantos) We don't check for valid keys but just the bare array parsing,
// let this for 'jose' lib verification
export function parseJwks(raw: string | undefined): jose.JSONWebKeySet | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    if (parsed?.keys && Array.isArray(parsed.keys)) {
      return parsed as jose.JSONWebKeySet
    }
    return null
  } catch {
    return null
  }
}

/**
 * Extract JWT token from 'Authorization' header or fallback to 'sb-api-key' compatibility
 *
 * Parses the Authorization header to extract the Bearer token.
 * Expects format: "Bearer <token>"
 *
 * @param req - The HTTP request object
 * @returns The JWT token string or an authentication failure
 */
function extractBearerToken(authHeader: string | null): string | null {
  const tokenParts = (authHeader ?? '').trim().split(/\s+/)
  const [bearer, token] = tokenParts
  if (bearer.toLowerCase() !== 'bearer' || tokenParts.length !== 2 || !token) {
    return null
  }
  return token
}

function getAuthToken(req: Request): string | AuthFailure {
  const authHeader = req.headers.get('authorization')
  const sbApiKeyCompatibilityToken = req.headers.get('sb-api-key')

  if (!authHeader && !sbApiKeyCompatibilityToken) {
    return {
      code: RequestErrors.MissingAuthHeader,
      message: 'Missing authorization header',
    }
  }

  // NOTE:(kallebysantos) Compatibility mode is triggered when all conditions match:
  // - API proxy mints a temp token
  // - Original bearer is not present or is ApiKey
  const bearerToken = extractBearerToken(authHeader)
  const token = !bearerToken || bearerToken.startsWith('sb_')
    ? sbApiKeyCompatibilityToken
    : bearerToken

  if (!token) {
    return {
      code: RequestErrors.InvalidTokenFormat,
      message: 'Invalid JWT format',
    }
  }

  return token
}

function getAuthErrorResponse({ code, message = 'Invalid JWT' }: AuthFailure) {
  return Response.json(
    {
      code,
      message,
      // DEPRECATED: Retained for backward compatibility.
      msg: message,
    },
    {
      status: 401,
      headers: {
        ...ERROR_CORS_HEADERS,
        'sb-error-code': code,
      },
    }
  )
}

async function isValidLegacyJWT(jwt: string): Promise<AuthFailure | null> {
  if (!JWT_SECRET) {
    logInternal('main', 'error', 'JWT_SECRET not available for HS256 token verification')
    return { code: RequestErrors.InvalidLegacyJWT }
  }

  const encoder = new TextEncoder();
  const secretKey = encoder.encode(JWT_SECRET);

  try {
    await jose.jwtVerify(jwt, secretKey);
  } catch (e) {
    logInternal('main', 'error', 'Symmetric Legacy JWT verification error', e);
    return { code: RequestErrors.InvalidLegacyJWT }
  }
  return null
}

async function isValidJWT(jwt: string): Promise<AuthFailure | null> {
  if (!LOCAL_JWKS) {
    logInternal('main', 'error', 'JWKS not available for ES256/RS256 token verification')
    return { code: RequestErrors.InvalidAsymmetricJWT }
  }

  try {
    await jose.jwtVerify(jwt, LOCAL_JWKS);
  } catch (e) {
    logInternal('main', 'error', 'Asymmetric JWT verification error', e);
    return { code: RequestErrors.InvalidAsymmetricJWT }
  }

  return null
}

/**
 * Verify JWT token, handling both legacy (HS256) and newer (ES256/RS256) algorithms
 * 
 * This function automatically detects the algorithm used in the token and applies
 * the appropriate verification method:
 * - HS256: Uses JWT_SECRET (symmetric key)
 * - ES256/RS256: Uses JWKS endpoint (asymmetric public keys)
 * 
 * This fix ensures compatibility with both legacy tokens and newer asymmetric tokens,
 * resolving the "Key for the ES256 algorithm must be of type CryptoKey" error.
 * 
 * @param jwt - The JWT token string to verify
 * @returns Authentication failure details, or null when verification succeeds
 */
async function isValidHybridJWT(jwt: string): Promise<AuthFailure | null> {
  let jwtAlgorithm: string | undefined
  try {
    jwtAlgorithm = jose.decodeProtectedHeader(jwt).alg
  } catch (e) {
    logInternal('main', 'error', 'JWT format error', e)
    return {
      code: RequestErrors.InvalidTokenFormat,
      message: 'Invalid JWT format',
    }
  }

  if (typeof jwtAlgorithm !== 'string' || !jwtAlgorithm) {
    return {
      code: RequestErrors.InvalidTokenFormat,
      message: 'Invalid JWT format',
    }
  }

  if (jwtAlgorithm === 'HS256') {
    logInternal('main', 'info', `Legacy token type detected, attempting ${jwtAlgorithm} verification.`)

    return await isValidLegacyJWT(jwt)
  }

  if (jwtAlgorithm === 'ES256' || jwtAlgorithm === 'RS256') {
    return await isValidJWT(jwt)
  }

  return {
    code: RequestErrors.UnsupportedTokenAlgorithm,
    message: `Unsupported JWT algorithm ${jwtAlgorithm}`,
  }
}

Deno.serve({ onError }, async (req: Request) => {
  if (req.url.endsWith(mcpResourcePath)) {
    return Response.json({
      resource: `${SUPABASE_PUBLIC_URL}/mcp`,
      authorization_servers: [JWT_ISSUER],
      scopes_supported: ['openid', 'profile', 'email', 'offline_access'],
    })
  }

  const start = performance.now()
  const requestId = crypto.randomUUID()
  const url = new URL(req.url)
  const { pathname } = url
  if (pathname === '/_internal/metrics') {
    return handleMetricsRequest(req)
  }

  const path_parts = pathname.split('/')
  const service_name = path_parts[1]

  // Every response this handler returns goes through logResponse, so each request
  // gets exactly one record. Thrown errors are answered by onError instead.
  const logResponse = (response: Response, executionId?: string): Response => {
    try {
      emitLog({
        stream: 'request',
        timestamp: new Date().toISOString(),
        msg: `${req.method} ${pathname} ${response.status}`,
        metadata: {
          // Omitted for the bare root path; Vector then stores null.
          function_id: service_name || undefined,
          request_id: requestId,
          execution_id: executionId,
          request: { method: req.method, pathname },
          response: { status_code: response.status },
          execution_time_ms: Math.round(performance.now() - start),
        },
      })
    } catch (error) {
      logInternal('main', 'error', 'main worker failed to emit request log', error)
    }
    return response
  }

  if (req.method !== 'OPTIONS' && VERIFY_JWT) {
    const token = getAuthToken(req)
    if (typeof token !== 'string') {
      return logResponse(getAuthErrorResponse(token))
    }
    const authFailure = await isValidHybridJWT(token)
    if (authFailure) {
      return logResponse(getAuthErrorResponse(authFailure))
    }
  }

  if (!service_name || service_name === 'main') {
    return logResponse(
      getFunctionErrorResponse({
        code: RequestErrors.NotFound,
        message: 'Requested function was not found',
        status: 404,
      })
    )
  }

  const servicePath = `/home/deno/functions/${service_name}`

  try {
    const serviceInfo = await Deno.stat(servicePath)
    if (!serviceInfo.isDirectory) {
      return logResponse(
        getFunctionErrorResponse({
          code: RequestErrors.NotFound,
          message: 'Requested function was not found',
          status: 404,
        })
      )
    }
  } catch (e) {
    if (e instanceof Deno.errors.NotFound) {
      return logResponse(
        getFunctionErrorResponse({
          code: RequestErrors.NotFound,
          message: 'Requested function was not found',
          status: 404,
        })
      )
    }
    logInternal('main', 'error', 'function dispatch failed', e)
    return logResponse(
      getFunctionErrorResponse({
        code: RequestErrors.BootError,
        message: 'Function failed to start (please check logs)',
        status: 503,
      })
    )
  }

  const memoryLimitMb = 256
  // Keep the wall clock above the 150s request idle timeout configured in Compose.
  const workerTimeoutMs = 400_000
  const requestAbsentTimeoutMs = 60_000
  const noModuleCache = false
  // Using a common Import Map for all functions 
  // to use a scope 'deno.json' it must be dinamically resolved base on the 'service_name'
  const importMapPath = `/home/deno/functions/deno.jsonc`
  // SUPABASE_FUNCTION_SLUG is listed after the container env snapshot so
  // nothing in it can shadow the value, and it is per-request because only this
  // worker knows which function the request resolved to.
  const envVarsObj = { ...Deno.env.toObject(), SUPABASE_FUNCTION_SLUG: service_name }
  const envVars = Object.keys(envVarsObj).map((k) => [k, envVarsObj[k]])

  let executionId: string | undefined

  const callWorker = async (req: Request, retriesLeft = MAX_WORKER_RETRIES): Promise<Response> => {
    executionId = undefined
    // Preserve the body before fetch() can consume it, even on a failed attempt.
    // Must run before `new Request(req)` below, which takes over the body.
    // The unread retry branch can buffer the entire body in main-worker memory,
    // even when the first attempt succeeds.
    const retryReq = retriesLeft > 0 ? req.clone() : null

    try {
      const worker = await EdgeRuntime.userWorkers.create({
        servicePath,
        memoryLimitMb,
        workerTimeoutMs,
        context: { supervisor: { requestAbsentTimeoutMs } },
        noModuleCache,
        importMapPath,
        envVars,
      })
      executionId = worker.key
      // Gateway-minted internal JWT is for this router only; never expose it to user functions.
      const userReq = new Request(req)
      userReq.headers.delete('sb-api-key')
      EdgeRuntime.applySupabaseTag(req, userReq)
      return handleWorkerResponse(await worker.fetch(userReq))
    } catch (e) {
      // Retirement rejects before dispatch, so user code has not run yet.
      if (e instanceof Deno.errors.WorkerAlreadyRetired && retryReq) {
        logInternal('main', 'warning', `${service_name}: worker retired before dispatch; retrying (${retriesLeft} left)`)
        // Request.clone() does not copy the tag that connects streaming to the client.
        EdgeRuntime.applySupabaseTag(req, retryReq)
        return await callWorker(retryReq, retriesLeft - 1)
      }

      logInternal('main', 'error', 'function dispatch failed', e)
      return getFunctionErrorResponse(resolveRuntimeError(e))
    }
  }

  let response: Response
  try {
    response = await callWorker(req)
  } catch (error) {
    // Also account for preparation failures outside callWorker's inner try.
    logInternal('main', 'error', 'request preparation failed', error)
    response = getFunctionErrorResponse(resolveRuntimeError(error))
  }

  // user_workers.js constructs a new Response before returning it.
  // Its headers are mutable; a response/body rebuild is unnecessary.
  if (executionId) {
    response.headers.set('x-deno-execution-id', executionId)
    const exposed = (response.headers.get('Access-Control-Expose-Headers') ?? '')
      .split(',').map((name) => name.trim()).filter(Boolean)
    if (!exposed.some((name) => name.toLowerCase() === 'x-deno-execution-id')) {
      exposed.push('x-deno-execution-id')
    }
    response.headers.set('Access-Control-Expose-Headers', exposed.join(', '))
  }

  return logResponse(response, executionId)
})
