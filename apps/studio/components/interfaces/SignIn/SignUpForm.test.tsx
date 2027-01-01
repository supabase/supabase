import { fireEvent, screen, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { forwardRef, useImperativeHandle } from 'react'
import { beforeEach, expect, onTestFinished, test, vi } from 'vitest'

import { SignUpForm } from './SignUpForm'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { recordTelemetry } from '@/tests/lib/telemetry-recorder'

const captcha = vi.hoisted(() => ({
  execute: vi.fn(),
  onOpen: undefined as (() => void) | undefined,
}))

vi.mock('@hcaptcha/react-hcaptcha', () => ({
  default: forwardRef<unknown, { onOpen?: () => void }>(function HCaptchaMock({ onOpen }, ref) {
    captcha.onOpen = onOpen
    useImperativeHandle(ref, () => ({ execute: captcha.execute, resetCaptcha: vi.fn() }))
    return null
  }),
}))

const signUpRequests = vi.fn()

beforeEach(() => {
  captcha.execute.mockReset()
  signUpRequests.mockReset()
})

function mockSignUp({
  status = 200,
  message = 'captcha protection: request disallowed',
}: { status?: number; message?: string } = {}) {
  addAPIMock({
    method: 'post',
    path: '/platform/signup',
    response: () => {
      signUpRequests()
      return status === 200 ? HttpResponse.json({}) : HttpResponse.json({ message }, { status })
    },
  })
}

function recordUnhandledRejections() {
  const reasons: unknown[] = []
  const record = (reason: unknown) => reasons.push(reason)
  process.on('unhandledRejection', record)
  onTestFinished(() => {
    process.off('unhandledRejection', record)
  })
  return reasons
}

async function submitSignUp() {
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'person@example.com' } })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Password123!' } })
  fireEvent.click(screen.getByRole('button', { name: 'Sign up' }))
}

const captchaEvents = (events: ReturnType<typeof recordTelemetry>) =>
  events
    .filter((event) => event.action.startsWith('sign_up_captcha_'))
    .map(({ action, custom_properties }) => ({ action, custom_properties }))

test.each([
  { isChallengeShown: false, expectedActions: ['sign_up_captcha_completed'] },
  {
    isChallengeShown: true,
    expectedActions: ['sign_up_captcha_opened', 'sign_up_captcha_completed'],
  },
])(
  'sends completed with challengeShown $isChallengeShown',
  async ({ isChallengeShown, expectedActions }) => {
    const events = recordTelemetry()
    mockSignUp()
    captcha.execute.mockImplementation(async () => {
      if (isChallengeShown) captcha.onOpen?.()
      return { response: 'token', key: 'key' }
    })
    customRender(<SignUpForm />)

    await submitSignUp()

    await waitFor(() => expect(signUpRequests).toHaveBeenCalledOnce())
    await waitFor(() => expect(captchaEvents(events)).toHaveLength(expectedActions.length))
    expect(captchaEvents(events).map((event) => event.action)).toEqual(expectedActions)
    expect(captchaEvents(events).at(-1)?.custom_properties).toMatchObject({
      challengeShown: isChallengeShown,
    })
  }
)

test.each([
  { rejection: 'challenge-closed', expected: { action: 'sign_up_captcha_closed' } },
  {
    rejection: 'challenge-expired',
    expected: {
      action: 'sign_up_captcha_failed',
      custom_properties: { stage: 'client', reason: 'challenge-expired' },
    },
  },
  {
    rejection: new Error('script failed to load'),
    expected: {
      action: 'sign_up_captcha_failed',
      custom_properties: { stage: 'client', reason: 'unknown' },
    },
  },
])(
  'tracks a rejected challenge ($rejection) and skips sign-up',
  async ({ rejection, expected }) => {
    const rejections = recordUnhandledRejections()
    const events = recordTelemetry()
    mockSignUp()
    captcha.execute.mockRejectedValue(rejection)
    customRender(<SignUpForm />)

    await submitSignUp()

    await waitFor(() => expect(captchaEvents(events)).toHaveLength(1))
    expect(captchaEvents(events)[0]).toMatchObject(expected)
    await waitFor(() => expect(rejections).toEqual([rejection]))
    expect(signUpRequests).not.toHaveBeenCalled()
  }
)

test.each([
  { status: 400, message: 'captcha protection: request disallowed' },
  { status: 500, message: 'Invalid captcha response' },
])(
  'sends failed with stage server when the sign-up API rejects the captcha ($status)',
  async ({ status, message }) => {
    const events = recordTelemetry()
    mockSignUp({ status, message })
    captcha.execute.mockResolvedValue({ response: 'token', key: 'key' })
    customRender(<SignUpForm />)

    await submitSignUp()

    await waitFor(() => expect(captchaEvents(events)).toHaveLength(2))
    expect(captchaEvents(events)[1]).toMatchObject({
      action: 'sign_up_captcha_failed',
      custom_properties: { stage: 'server', reason: 'captcha_failed' },
    })
  }
)

test('sends no captcha failure when the sign-up API rejects for another reason', async () => {
  const events = recordTelemetry()
  mockSignUp({ status: 422, message: 'User already registered' })
  captcha.execute.mockResolvedValue({ response: 'token', key: 'key' })
  customRender(<SignUpForm />)

  await submitSignUp()

  await waitFor(() => expect(signUpRequests).toHaveBeenCalledOnce())
  await waitFor(() => expect(screen.getByRole('button', { name: 'Sign up' })).toBeEnabled())
  await new Promise((resolve) => setTimeout(resolve, 50))
  expect(captchaEvents(events).map((event) => event.action)).toEqual(['sign_up_captcha_completed'])
})

test('reports challengeShown per run, not per page load', async () => {
  const events = recordTelemetry()
  mockSignUp({ status: 400 })
  captcha.execute.mockImplementationOnce(async () => {
    captcha.onOpen?.()
    return { response: 'token', key: 'key' }
  })
  captcha.execute.mockResolvedValue({ response: 'token', key: 'key' })
  customRender(<SignUpForm />)

  await submitSignUp()
  await waitFor(() => expect(signUpRequests).toHaveBeenCalledTimes(1))
  await waitFor(() => expect(screen.getByRole('button', { name: 'Sign up' })).toBeEnabled())
  fireEvent.click(screen.getByRole('button', { name: 'Sign up' }))
  await waitFor(() => expect(signUpRequests).toHaveBeenCalledTimes(2))

  await waitFor(() => {
    const completedEventProperties = captchaEvents(events)
      .filter((event) => event.action === 'sign_up_captcha_completed')
      .map((event) => event.custom_properties)

    expect(completedEventProperties).toMatchObject([
      { challengeShown: true }, // first attempt
      { challengeShown: false }, // retry
    ])
  })
})
