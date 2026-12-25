import { describe, expect, it } from 'vitest'

import { FormSchema } from './CreateCronJobSheet.constants'

const httpRequest = (overrides: {
  endpoint?: string
  httpHeaders?: { name: string; value: string }[]
}) => ({
  type: 'http_request' as const,
  method: 'POST' as const,
  endpoint: 'https://hooks.example.com/webhook',
  timeoutMs: 1000,
  httpHeaders: [],
  snippet: '',
  ...overrides,
})

describe('CreateCronJobSheet FormSchema', () => {
  it.each([
    {
      case: 'incomplete http_request hostnames',
      values: httpRequest({ endpoint: 'https://webhook' }),
      message: 'Please provide a valid URL',
    },
    {
      case: 'http_request URLs without an explicit protocol',
      values: httpRequest({ endpoint: 'hooks.example.com/webhook' }),
      message: 'Please prefix your URL with http:// or https://',
    },
    {
      case: 'key-only http_request headers',
      values: httpRequest({ httpHeaders: [{ name: 'X-Test', value: '' }] }),
      message: 'Header value is required',
    },
    {
      case: 'value-only edge function headers',
      values: {
        type: 'edge_function' as const,
        method: 'POST' as const,
        edgeFunctionName: 'my-function',
        timeoutMs: 1000,
        httpHeaders: [{ name: '', value: 'test-value' }],
        snippet: '',
      },
      message: 'Header name is required',
    },
  ])('rejects $case', ({ values, message }) => {
    const result = FormSchema.safeParse({
      name: 'Job',
      supportsSeconds: false,
      schedule: '* * * * *',
      values,
    })

    expect(result.success).toBe(false)
    expect(result.error?.issues.map((issue) => issue.message)).toContain(message)
  })

  const parseSchedule = (schedule: string) =>
    FormSchema.safeParse({
      name: 'Job',
      supportsSeconds: false,
      schedule,
      values: { type: 'sql_snippet', snippet: 'select 1' },
    })

  it.each([
    '0 9-17/2 * * *',
    '0 22-23,0-6 * * *',
    '0 9 * * MON-FRI',
    '0 9 * * SUN-SAT',
    '0 9 * * FRI-7',
    '0 9 * * SAT,SUN',
    '0 0 1 OCT-12 *',
    '0 9-9 * * *',
    '000 006-0022/2 * * *',
  ])('accepts the schedule "%s" and keeps it as typed', (schedule) => {
    const result = parseSchedule(schedule)

    expect(result.success).toBe(true)
    expect(result.data?.schedule).toBe(schedule)
  })

  it.each(['0 24 * * *', '0 9 * * FOO'])('rejects the schedule "%s"', (schedule) => {
    const result = parseSchedule(schedule)

    expect(result.success).toBe(false)
    expect(result.error?.issues.map((issue) => issue.message)).toContain('Invalid Cron format')
  })

  // pg_cron saves these but never runs them
  it.each([
    '0 22-6 * * *',
    '0 9 * * SAT-SUN',
    '0 9 * * 1-5,fri-1',
    '0 0 1 DEC-JAN *',
    '30-10/5 * * * *',
    '0 0022-006 * * *',
  ])('rejects the schedule "%s" because its range wraps around', (schedule) => {
    const result = parseSchedule(schedule)

    expect(result.success).toBe(false)
    expect(result.error?.issues[0].message).toMatch(/^Ranges can't wrap around/)
  })

  it('leaves the wrapping range out of the errors when the schedule is invalid anyway', () => {
    const result = parseSchedule('0 30-6 * * *')

    const messages = result.error?.issues.map((issue) => issue.message)
    expect(messages).toContain('Invalid Cron format')
    expect(messages).not.toContainEqual(expect.stringMatching(/^Ranges can't wrap around/))
  })
})
