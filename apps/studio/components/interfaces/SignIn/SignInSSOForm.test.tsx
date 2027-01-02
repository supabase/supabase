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

const mockSignIn = (error: AuthError | null = null) =>
  vi.spyOn(auth, 'signInWithSSO').mockResolvedValue({ data: null, error } as never)

const submit = async (email: string, { remember }: { remember: boolean }) => {
  fireEvent.change(await screen.findByLabelText('Email'), { target: { value: email } })
  const checkbox = screen.getByRole('checkbox', { name: 'Remember me' })
  if ((checkbox.getAttribute('aria-checked') === 'true') !== remember) fireEvent.click(checkbox)
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
}

test('leaves Remember me unchecked and the email empty when nothing is stored', async () => {
  customRender(<SignInSSOForm />)

  expect(await screen.findByLabelText('Email')).toHaveValue('')
  expect(screen.getByRole('checkbox', { name: 'Remember me' })).not.toBeChecked()
})

test('prefills the remembered email and checks Remember me', async () => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify('jane@example.com'))
  customRender(<SignInSSOForm />)

  await waitFor(() => expect(screen.getByLabelText('Email')).toHaveValue('jane@example.com'))
  expect(screen.getByRole('checkbox', { name: 'Remember me' })).toBeChecked()
})

test('ignores a stored value that is not an email', async () => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ email: 'jane@example.com' }))
  customRender(<SignInSSOForm />)

  expect(await screen.findByLabelText('Email')).toHaveValue('')
  expect(screen.getByRole('checkbox', { name: 'Remember me' })).not.toBeChecked()
})

test('does not store the email when Remember me is unchecked', async () => {
  const signIn = mockSignIn()
  customRender(<SignInSSOForm />)

  await submit('jane@example.com', { remember: false })

  await waitFor(() => expect(signIn).toHaveBeenCalled())
  await waitFor(() =>
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null')).toBe(null)
  )
})

test('stores the email after a successful sign in with Remember me checked', async () => {
  const signIn = mockSignIn()
  customRender(<SignInSSOForm />)

  await submit('jane@example.com', { remember: true })

  await waitFor(() => expect(signIn).toHaveBeenCalled())
  await waitFor(() =>
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify('jane@example.com'))
  )
})

test('forgets a remembered email after a sign in with Remember me unchecked', async () => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify('jane@example.com'))
  const signIn = mockSignIn()
  customRender(<SignInSSOForm />)
  await waitFor(() => expect(screen.getByLabelText('Email')).toHaveValue('jane@example.com'))

  await submit('jane@example.com', { remember: false })

  await waitFor(() => expect(signIn).toHaveBeenCalled())
  await waitFor(() => expect(window.localStorage.getItem(STORAGE_KEY)).toBe('null'))
})

test('keeps the stored value when the sign in fails', async () => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify('jane@example.com'))
  const signIn = mockSignIn(new AuthError('No SSO provider'))
  customRender(<SignInSSOForm />)
  await waitFor(() => expect(screen.getByLabelText('Email')).toHaveValue('jane@example.com'))

  await submit('john@example.com', { remember: false })

  await waitFor(() => expect(signIn).toHaveBeenCalled())
  expect(window.localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify('jane@example.com'))
})
