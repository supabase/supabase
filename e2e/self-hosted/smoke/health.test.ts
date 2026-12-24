import { describe, expect, test } from 'vitest'

import { dashboardAuthHeaders, gatewayFetch } from '../helpers/clients.ts'
import { declaredServices, stackContainers } from '../helpers/docker.ts'
import { waitForGateway } from '../helpers/ready.ts'
import { config, need, testWhen } from '../helpers/services.ts'

describe('gateway', () => {
  // Runs first in the suite. It also absorbs the moment right after a start
  // in which the gateway does not serve an upstream yet.
  test('serves every upstream', { timeout: 90_000 }, async () => {
    await waitForGateway({ timeoutMs: 60_000 })
  })
})

describe('Studio dashboard', () => {
  test('returns 200 with the dashboard credentials', async () => {
    // Studio answers the root path with a redirect to the default project.
    const response = await gatewayFetch('/', {
      headers: dashboardAuthHeaders(),
      redirect: 'follow',
    })
    expect(response.status).toBe(200)
  })

  test('returns 401 without credentials', async () => {
    const response = await gatewayFetch('/')
    expect(response.status).toBe(401)
  })
})

describe('containers', () => {
  testWhen(need.docker())('every service of the config is up and healthy', async () => {
    const containers = new Map((await stackContainers()).map((c) => [c.service, c]))

    const problems: string[] = []
    for (const service of await declaredServices()) {
      const container = containers.get(service.name)
      if (container === undefined) {
        // The container of a finished one-shot service may have been pruned.
        if (service.staysUp) problems.push(`${service.name}: no container`)
      } else if (container.state === 'running') {
        // An empty health status means the service defines no health check.
        if (container.health !== '' && container.health !== 'healthy') {
          problems.push(`${service.name}: health is ${container.health}`)
        }
      } else if (service.staysUp || container.state !== 'exited' || container.exitCode !== 0) {
        problems.push(`${service.name}: ${container.state}, exit code ${container.exitCode}`)
      }
    }

    expect(problems).toEqual([])
  })

  // Skips and gateway-specific expectations rely on the service list that
  // helpers/config.ts derives from COMPOSE_FILE. This keeps that table in
  // step with the compose files.
  const unknownOverride =
    config.unknownOverrides.length > 0
      ? `COMPOSE_FILE lists an override the suite has no entry for (${config.unknownOverrides[0]})`
      : null

  testWhen(need.docker(), unknownOverride)(
    'match the services derived from COMPOSE_FILE',
    async () => {
      const declared = await declaredServices()
      const longRunning = declared.filter((service) => service.staysUp)
      expect(longRunning.map((service) => service.name).sort()).toEqual([...config.services].sort())
    }
  )
})
