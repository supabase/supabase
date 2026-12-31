import { expect } from 'vitest'

import { composeOrThrow, stackContainers } from '../helpers/docker.ts'
import { waitFor, waitForGateway } from '../helpers/ready.ts'
import { describeWhen, need, testWhen } from '../helpers/services.ts'
import { createTestUser, signIn } from '../helpers/users.ts'

// What a service does when another one that it depends on restarts under it.
// Docker doesn't count a restart that was asked for, so a restart count that
// goes up here is a service that ended because the other one was away.

const SIGN_INS = 20

/** The services that are not up and healthy, each with its state. */
async function notHealthy(): Promise<string[]> {
  return (await stackContainers())
    .filter(({ staysUp }) => staysUp)
    .filter(({ state, health }) => state !== 'running' || !['', 'healthy'].includes(health))
    .map(({ service, state, health }) => `${service}: ${state} ${health}`)
}

describeWhen(need.docker(), need.disruptive())('a restart of the database', () => {
  // Auth keeps connections open for the next request. The ones from before
  // the restart are dead, and each one that Auth still uses fails a request.
  testWhen(need.service('auth'))(
    'does not fail the sign-ins after it',
    { timeout: 180_000 },
    async () => {
      const user = await createTestUser('db-restart')
      // At the same time, so that Auth opens as many connections as it may.
      await Promise.all(Array.from({ length: SIGN_INS }, () => signIn(user)))

      await composeOrThrow(['restart', 'db'], { timeoutMs: 60_000 })
      await waitFor(
        'the database to be healthy again',
        async () => {
          const db = (await stackContainers()).find(({ service }) => service === 'db')
          return db?.state === 'running' && db.health === 'healthy' ? true : undefined
        },
        { timeoutMs: 45_000 }
      )

      // One after another: each takes a connection that Auth has at that time.
      const failures: string[] = []
      for (let attempt = 1; attempt <= SIGN_INS; attempt += 1) {
        await signIn(user).catch((error: Error) => failures.push(`${attempt}: ${error.message}`))
      }
      // Soft, so that the stack is left healthy after a failure too.
      expect.soft(failures, `failed sign-ins of ${SIGN_INS}`).toEqual([])

      let unhealthy: string[] = []
      await waitFor(
        'every container to be healthy again',
        async () => {
          unhealthy = await notHealthy()
          return unhealthy.length === 0 ? true : undefined
        },
        { timeoutMs: 45_000 }
      ).catch((error: Error) => {
        throw new Error(`${error.message}. Not healthy: ${unhealthy.join('; ')}`)
      })
      await waitForGateway({ timeoutMs: 20_000 })
    }
  )
})
