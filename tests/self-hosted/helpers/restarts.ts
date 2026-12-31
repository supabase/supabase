import { expect } from 'vitest'

import { stackContainers } from './docker.ts'
import { need } from './services.ts'

// When the process of a container ends, Docker starts it again within
// seconds, and requests are answered as before. Only the restart count of the
// container tells that it happened. So every test file is checked for it: the
// counts of all containers before its first test and after its last one.

let before: Map<string, number> | undefined
const announced = new Map<string, number>()

async function restartCounts(): Promise<Map<string, number>> {
  const containers = await stackContainers()
  return new Map(containers.map(({ service, restarts }) => [service, restarts]))
}

/** Before the tests of a file: remembers the restart count of every container. */
export async function rememberRestarts(): Promise<void> {
  if (need.docker() !== null) return
  before = await restartCounts()
}

/**
 * A test that makes Docker restart the container of a service says so, once
 * per restart. Any other restart fails the file.
 */
export function expectRestart(service: string): void {
  announced.set(service, (announced.get(service) ?? 0) + 1)
}

/** After the tests of a file: fails when Docker restarted a container that no test announced. */
export async function expectNoOtherRestarts(): Promise<void> {
  if (before === undefined) return
  const after = await restartCounts()
  const restarted: string[] = []
  for (const [service, count] of after) {
    const start = before.get(service)
    // A container that is new since the file started has nothing to compare with.
    if (start === undefined) continue
    const unannounced = count - start - (announced.get(service) ?? 0)
    if (unannounced !== 0) restarted.push(`${service}: ${unannounced}`)
  }
  expect(restarted, 'restarts by Docker while this file ran, per service').toEqual([])
}
