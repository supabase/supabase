import { describe, inject, test } from 'vitest'

import { config, type Gateway, type Pooler, type Service, type StorageBackend } from './config.ts'
import type { DockerTier } from './docker.ts'
import { baseUrl, flags, publicUrl } from './env.ts'

export { config } from './config.ts'
export type { Gateway, Pooler, Service, StackConfig, StorageBackend } from './config.ts'

declare module 'vitest' {
  export interface ProvidedContext {
    dockerTier: DockerTier
  }
}

export function hasService(name: Service): boolean {
  return config.services.includes(name)
}

/**
 * A requirement that is not met, as the reason to show for the skip, or
 * `null` when it is met.
 */
export type Unmet = string | null

/** Requirements a test or a group can have. Pass them to `testWhen` or `describeWhen`. */
export const need = {
  service(name: Service): Unmet {
    return hasService(name) ? null : `service ${name} is not in this config`
  },
  gateway(gateway: Gateway): Unmet {
    return config.gateway === gateway ? null : `the gateway is ${config.gateway}, not ${gateway}`
  },
  pooler(pooler: Pooler): Unmet {
    return config.pooler === pooler ? null : `the pooler is ${config.pooler}, not ${pooler}`
  },
  storageBackend(backend: StorageBackend): Unmet {
    return config.storageBackend === backend
      ? null
      : `the Storage backend is ${config.storageBackend}, not ${backend}`
  },
  /**
   * The suite reaches the stack under the host of its public URL. Storage
   * checks the signature of an S3 request against that host, whatever
   * address the request came in on, so an S3 client has to use it.
   */
  publicHost(): Unmet {
    const host = publicUrl === undefined ? undefined : URL.parse(publicUrl)?.host
    return host === new URL(baseUrl).host
      ? null
      : 'S3 requests have to be sent to the host of SUPABASE_PUBLIC_URL, and the base URL is another'
  },
  /** Docker and the stack's files on this host: container state, logs, `psql`. */
  docker(): Unmet {
    const tier = inject('dockerTier')
    return tier.available ? null : `needs the Docker tier: ${tier.reason}`
  },
  /** Restarts a container or ends the process of a service. */
  disruptive(): Unmet {
    return flags.disruptive ? null : 'disruptive, set SELF_HOSTED_DISRUPTIVE=1 to run it'
  },
  /** Takes longer than about 30 seconds. */
  slow(): Unmet {
    return flags.slow ? null : 'slow, set SELF_HOSTED_SLOW=1 to run it'
  },
}

type Register = (name: string, ...rest: unknown[]) => unknown
type Registrar = Register & Record<'each' | 'for', (...table: unknown[]) => Register>

// Wraps `test` or `describe`. With a reason, everything registered through
// the wrapper is skipped and the reason is appended to the name, so it shows
// in every reporter. Only a direct call, `.each` and `.for` are allowed, with
// or without a reason: other modifiers (`.skipIf`, `.runIf`, `.extend`) build
// a new test that no longer carries the skip, and a test that should skip
// would run.
function conditional<T extends typeof test | typeof describe>(api: T, reason: Unmet): T {
  const target = (reason === null ? api : api.skip) as unknown as Registrar
  const named = (register: Register): Register =>
    reason === null
      ? register
      : (name, ...rest) => register(`${name} [skipped: ${reason}]`, ...rest)

  return new Proxy(named(target), {
    get(wrapper, property) {
      if (property === 'each' || property === 'for') {
        return (...table: unknown[]) => named(target[property](...table))
      }
      if (typeof property === 'symbol' || property in Function.prototype) {
        return Reflect.get(wrapper, property)
      }
      throw new Error(
        `testWhen() and describeWhen() take a direct call, .each or .for, not .${property}`
      )
    },
  }) as unknown as T
}

function firstUnmet(needs: Unmet[]): Unmet {
  return needs.find((reason) => reason !== null) ?? null
}

/**
 * `test` for a case with requirements. It is skipped, with the reason in its
 * name, when one of them is not met:
 *
 *     testWhen(need.docker())('every service is healthy', async () => { ... })
 *     testWhen(need.gateway('kong')).each(rows)('$name', async (row) => { ... })
 */
export function testWhen(...needs: Unmet[]): typeof test {
  return conditional(test, firstUnmet(needs))
}

/** `describe` for a group with requirements. See `testWhen`. */
export function describeWhen(...needs: Unmet[]): typeof describe {
  return conditional(describe, firstUnmet(needs))
}
