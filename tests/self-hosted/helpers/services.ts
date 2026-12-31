import { inject } from 'vitest'

import { config, type Gateway, type Pooler, type Service, type StorageBackend } from './config.ts'
import type { DockerTier } from './docker.ts'
import { baseUrl, flags, publicUrl, stateDir } from './env.ts'
import type { Unmet } from './when.ts'

export { config } from './config.ts'
export type { Gateway, Pooler, Service, StackConfig, StorageBackend } from './config.ts'
export { describeWhen, testWhen, type Unmet } from './when.ts'

declare module 'vitest' {
  export interface ProvidedContext {
    dockerTier: DockerTier
  }
}

export function hasService(name: Service): boolean {
  return config.services.includes(name)
}

/** Requirements a test or a group can have. Pass them to `testWhen` or `describeWhen`. */
export const need = {
  service(name: Service): Unmet {
    return hasService(name) ? null : `service ${name} is not in this config`
  },
  gateway(gateway: Gateway): Unmet {
    return config.gateway === gateway ? null : `the gateway is ${config.gateway}, not ${gateway}`
  },
  /** A reverse proxy in front of the stack: Caddy or nginx. */
  proxy(): Unmet {
    return config.proxy !== null ? null : 'there is no reverse proxy in this config'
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
  /** A directory that keeps state between the runs of the upgrade tests. */
  stateDir(): Unmet {
    return stateDir !== undefined ? null : 'set SELF_HOSTED_STATE_DIR to run it'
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
