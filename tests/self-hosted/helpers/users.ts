import { randomBytes } from 'node:crypto'
import type { SupabaseClient } from '@supabase/supabase-js'

import { publishableClient, secretClient } from './clients.ts'
import { addSecret, redact } from './env.ts'
import { onCleanup, uniqueName } from './names.ts'

export interface TestUser {
  id: string
  email: string
  password: string
}

export function testPassword(): string {
  const password = 'Aa1!' + randomBytes(24).toString('hex')
  addSecret(password)
  return password
}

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
 * stack's email settings are, and removes it when the test file ends. With
 * `keep`, the removal is left to the caller.
 */
export async function createTestUser(
  label = 'user',
  options: { keep?: boolean } = {}
): Promise<TestUser> {
  const email = testEmail(label)
  const password = testPassword()
  const { data, error } = await secretClient().auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })
  if (error) throw new Error(`Could not create a test user: ${redact(error.message)}`)
  if (!options.keep) removeUserOnCleanup(data.user.id)
  return { id: data.user.id, email, password }
}

async function signInWith(client: SupabaseClient, user: TestUser): Promise<string> {
  const { data, error } = await client.auth.signInWithPassword({
    email: user.email,
    password: user.password,
  })
  if (error) throw new Error(`Could not sign in a test user: ${redact(error.message)}`)
  addSecret(data.session.access_token)
  addSecret(data.session.refresh_token)
  return data.session.access_token
}

/** Signs a user in and returns the access token, as Auth signed it. */
export function signIn(user: TestUser): Promise<string> {
  return signInWith(publishableClient(), user)
}

/** A supabase-js client that acts as the user: it is signed in, and sends the user's token. */
export async function signedInClient(user: TestUser): Promise<SupabaseClient> {
  const client = publishableClient()
  await signInWith(client, user)
  return client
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
