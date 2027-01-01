// Wire formats of the AWS protocols the mock speaks. AWS clients send every call to one endpoint,
// so the router identifies the service per request and each service answers in its own format:
//
//   GameLift  AWS JSON 1.1   POST /, X-Amz-Target: GameLift.<Op>,   JSON in/out
//   SQS       AWS JSON 1.0   POST /, X-Amz-Target: AmazonSQS.<Op>,  JSON in/out ("awsQueryCompatible")
//   SNS, STS  AWS Query      POST /, form-encoded Action=<Op>,      XML out

import { randomUUID } from 'node:crypto';

export class AwsError extends Error {
  code: string
  status: number
  /** SQS only: the legacy Query error code, sent in x-amzn-query-error so the SDK names it right. */
  queryCode: string | undefined

  constructor(code: string, message: string, status = 400, queryCode?: string) {
    super(message)
    this.code = code
    this.status = status
    this.queryCode = queryCode
  }
}

export type Service = 'gamelift' | 'sqs' | 'sns' | 'sts'

/**
 * Works out which service a request is for. The SigV4 credential scope names it
 * (Credential=AKID/date/region/<service>/aws4_request), which covers every signed request; the
 * operation markers are the fallback for unsigned ones (curl).
 */
export function detectService(headers: Headers, form: URLSearchParams | undefined): Service | undefined {
  const scope = /Credential=[^/]+\/\d{8}\/[^/]+\/([a-z0-9-]+)\/aws4_request/.exec(headers.get('authorization') ?? '')
  const signed = scope?.[1]
  if (signed === 'gamelift' || signed === 'sqs' || signed === 'sns' || signed === 'sts') {
    return signed
  }
  const target = headers.get('x-amz-target') ?? ''
  if (target.startsWith('GameLift.')) return 'gamelift'
  if (target.startsWith('AmazonSQS.')) return 'sqs'
  const action = form?.get('Action')
  if (action === 'GetCallerIdentity') return 'sts'
  if (action) return 'sns'
  return undefined
}

export function requestId(): string {
  return randomUUID()
}

// ---- AWS JSON 1.0 / 1.1 ----------------------------------------------------------------------

export function jsonResponse(version: '1.0' | '1.1', body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': `application/x-amz-json-${version}`, 'x-amzn-RequestId': requestId() },
  })
}

export function jsonError(version: '1.0' | '1.1', error: AwsError, typePrefix = ''): Response {
  const headers: Record<string, string> = {
    'Content-Type': `application/x-amz-json-${version}`,
    'x-amzn-RequestId': requestId(),
    'x-amzn-ErrorType': error.code,
  }
  if (error.queryCode) headers['x-amzn-query-error'] = `${error.queryCode};${error.status < 500 ? 'Sender' : 'Receiver'}`
  return new Response(JSON.stringify({ __type: `${typePrefix}${error.code}`, message: error.message }), {
    status: error.status,
    headers,
  })
}

/** Parses an AWS JSON request body; an empty body is an empty input. */
export function parseJsonBody(text: string): Record<string, unknown> {
  if (text.trim() === '') return {}
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    throw new AwsError('SerializationException', 'Request body is not valid JSON')
  }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new AwsError('SerializationException', 'Request body must be a JSON object')
  }
  return value as Record<string, unknown>
}

// ---- AWS Query (form in, XML out) ------------------------------------------------------------

export function xmlEscape(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/** <Tag>value</Tag> for each entry, values escaped. */
export function xmlFields(fields: Record<string, string>): string {
  return Object.entries(fields)
    .map(([tag, value]) => `<${tag}>${xmlEscape(value)}</${tag}>`)
    .join('')
}

export function queryResponse(action: string, xmlns: string, resultXml: string): Response {
  const body =
    `<?xml version="1.0" encoding="UTF-8"?>` +
    `<${action}Response xmlns="${xmlns}"><${action}Result>${resultXml}</${action}Result>` +
    `<ResponseMetadata><RequestId>${requestId()}</RequestId></ResponseMetadata></${action}Response>`
  return new Response(body, { status: 200, headers: { 'Content-Type': 'text/xml' } })
}

export function queryError(xmlns: string, error: AwsError): Response {
  const body =
    `<?xml version="1.0" encoding="UTF-8"?>` +
    `<ErrorResponse xmlns="${xmlns}"><Error><Type>${error.status < 500 ? 'Sender' : 'Receiver'}</Type>` +
    xmlFields({ Code: error.code, Message: error.message }) +
    `</Error><RequestId>${requestId()}</RequestId></ErrorResponse>`
  return new Response(body, { status: error.status, headers: { 'Content-Type': 'text/xml' } })
}

export function parseForm(text: string): URLSearchParams {
  return new URLSearchParams(text)
}

// ---- Input checks shared by the JSON services ------------------------------------------------

export function requireString(input: Record<string, unknown>, name: string): string {
  const value = input[name]
  if (typeof value !== 'string' || value === '') {
    throw new AwsError('InvalidRequestException', `${name} is required and must be a non-empty string`)
  }
  return value
}

export function optionalString(input: Record<string, unknown>, name: string): string | undefined {
  const value = input[name]
  if (value === undefined || value === null) return undefined
  if (typeof value !== 'string') throw new AwsError('InvalidRequestException', `${name} must be a string`)
  return value
}

export function optionalInt(input: Record<string, unknown>, name: string, min: number, max: number): number | undefined {
  const value = input[name]
  if (value === undefined || value === null) return undefined
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) {
    throw new AwsError('InvalidRequestException', `${name} must be an integer from ${min} to ${max}`)
  }
  return value
}

export function optionalStringArray(input: Record<string, unknown>, name: string): string[] | undefined {
  const value = input[name]
  if (value === undefined || value === null) return undefined
  if (!Array.isArray(value) || value.some((v) => typeof v !== 'string')) {
    throw new AwsError('InvalidRequestException', `${name} must be a list of strings`)
  }
  return value as string[]
}
