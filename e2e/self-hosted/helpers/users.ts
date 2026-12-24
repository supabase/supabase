import { publishableClient, secretClient } from './clients.ts'
import { addSecret, redact } from './env.ts'
import { onCleanup, uniqueName } from './names.ts'

export interface TestUser {
  id: string
  email: string
  password: string
}

/** A made-up password for throwaway users. */
export const TEST_PASSWORD = 'sh-test-password-123456'

/** An address no other test uses, on a domain reserved for examples. */
export function testEmail(label: string): string {
  return `${uniqueName(label)}@example.com`
}

/** Removes a user when the test file ends. A user that is already gone is fine. */
export function removeUserOnCleanup(id: string): void {
  onCleanup(`user ${id}`, async () => {
    const { error } = await secretClient().auth.admin.deleteUser(id)
    return error?.status === 404 ? {} : { error }
  })
}

/**
 * Creates a confirmed user through the admin API, so it works whatever the
 * stack's email settings are, and removes it when the test file ends.
 */
export async function createTestUser(label = 'user'): Promise<TestUser> {
  const email = testEmail(label)
  const { data, error } = await secretClient().auth.admin.createUser({
    email,
    password: TEST_PASSWORD,
    email_confirm: true,
  })
  if (error) throw new Error(`Could not create a test user: ${redact(error.message)}`)
  removeUserOnCleanup(data.user.id)
  return { id: data.user.id, email, password: TEST_PASSWORD }
}

/** Signs a user in and returns the access token, as Auth signed it. */
export async function signIn(user: TestUser): Promise<string> {
  const { data, error } = await publishableClient().auth.signInWithPassword(user)
  if (error) throw new Error(`Could not sign in a test user: ${redact(error.message)}`)
  addSecret(data.session.access_token)
  addSecret(data.session.refresh_token)
  return data.session.access_token
}

let session: Promise<string> | undefined

/**
 * The access token of one signed-in throwaway user, shared by the cases of a
 * test file. The user is created on first use.
 */
export function sessionToken(): Promise<string> {
  session ??= createTestUser('session').then(signIn)
  return session
}
