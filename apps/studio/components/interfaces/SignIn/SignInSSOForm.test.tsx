import { AuthError } from '@supabase/auth-js'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { LOCAL_STORAGE_KEYS } from 'common'
import { beforeEach, expect, test, vi } from 'vitest'

import { SignInSSOForm } from './SignInSSOForm'
import { auth } from '@/lib/gotrue'
import { customRender } from '@/tests/lib/custom-render'

vi.mock('@hcaptcha/react-hcaptcha', () => ({ default: () => null }))
vi.mock('@/lib/telemetry/track', () => ({ useTrack: () => vi.fn() }))
vi.mock('./SignIn.utils', () => ({
  resolveCaptchaToken: vi.fn().mockResolvedValue({ ok: true, token: 'captcha' }),
}))

const STORAGE_KEY = LOCAL_STORAGE_KEYS.LAST_SSO_SIGN_IN_EMAIL

beforeEach(() => {
  vi.restoreAllMocks()
  window.localStorage.clear()
})

const submit = async (email: string) => {
  const input = await screen.findByLabelText('Email')
  fireEvent.change(input, { target: { value: email } })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
}

test('prefills the email from the last SSO sign in', async () => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify('jane@example.com'))
  customRender(<SignInSSOForm />)

  await waitFor(() => expect(screen.getByLabelText('Email')).toHaveValue('jane@example.com'))
})

test('ignores a stored value that is not an email', async () => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ email: 'jane@example.com' }))
  customRender(<SignInSSOForm />)

  expect(await screen.findByLabelText('Email')).toHaveValue('')
})

test('remembers the email after a successful SSO sign in', async () => {
  const signIn = vi
    .spyOn(auth, 'signInWithSSO')
    .mockResolvedValue({ data: null, error: null } as never)
  customRender(<SignInSSOForm />)

  await submit('jane@example.com')

  await waitFor(() => expect(signIn).toHaveBeenCalled())
  await waitFor(() =>
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify('jane@example.com'))
  )
})

test('does not remember the email when the SSO sign in fails', async () => {
  const signIn = vi
    .spyOn(auth, 'signInWithSSO')
    .mockResolvedValue({ data: null, error: new AuthError('No SSO provider') } as never)
  customRender(<SignInSSOForm />)

  await submit('jane@example.com')

  await waitFor(() => expect(signIn).toHaveBeenCalled())
  expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull()
})
