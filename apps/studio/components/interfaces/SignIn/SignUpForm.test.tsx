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

function mockSignUp({ status = 200 }: { status?: number } = {}) {
  addAPIMock({
    method: 'post',
    path: '/platform/signup',
    response: () => {
      signUpRequests()
      return status === 200
        ? HttpResponse.json({})
        : HttpResponse.json({ message: 'captcha protection: request disallowed' }, { status })
    },
  })
}

// SignUpForm keeps hCaptcha's rejection unhandled, as before this tracking was added.
function ignoreUnhandledRejections() {
  const ignore = () => {}
  process.on('unhandledRejection', ignore)
  onTestFinished(() => {
    process.off('unhandledRejection', ignore)
  })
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
    ignoreUnhandledRejections()
    const events = recordTelemetry()
    mockSignUp()
    captcha.execute.mockRejectedValue(rejection)
    customRender(<SignUpForm />)

    await submitSignUp()

    await waitFor(() => expect(captchaEvents(events)).toHaveLength(1))
    expect(captchaEvents(events)[0]).toMatchObject(expected)
    expect(signUpRequests).not.toHaveBeenCalled()
  }
)

test('sends failed with stage server when the sign-up API rejects the captcha', async () => {
  const events = recordTelemetry()
  mockSignUp({ status: 400 })
  captcha.execute.mockResolvedValue({ response: 'token', key: 'key' })
  customRender(<SignUpForm />)

  await submitSignUp()

  await waitFor(() => expect(captchaEvents(events)).toHaveLength(2))
  expect(captchaEvents(events)[1]).toMatchObject({
    action: 'sign_up_captcha_failed',
    custom_properties: { stage: 'server', reason: 'captcha_failed' },
  })
})
