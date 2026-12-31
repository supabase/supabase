import { composeFiles, proxy, type Proxy } from './env.ts'

export type Gateway = 'envoy' | 'kong'
export type Pooler = 'supavisor' | 'pgbouncer'
export type StorageBackend = 'file' | 'rustfs' | 'minio'

const BASE_SERVICES = [
  'studio',
  'api-gw',
  'auth',
  'rest',
  'realtime',
  'storage',
  'imgproxy',
  'meta',
  'functions',
  'db',
  'supavisor',
] as const

// What each override file changes in the list of long-running services. An
// override that only reconfigures a service has an empty entry. One-shot
// services (a bucket setup job) are not listed.
//
// The health group compares this table with `docker compose config`, and the
// global setup compares it with the containers, so a compose change that is
// not reflected here fails there.
const OVERRIDES = {
  logs: { add: ['analytics', 'vector'] },
  pgbouncer: { add: ['pgbouncer'], remove: ['supavisor'] },
  rustfs: { add: ['rustfs'] },
  s3: { add: ['minio'] },
  caddy: { add: ['caddy'] },
  nginx: { add: ['nginx'] },
  // tests/docker-compose.nginx.test.yml
  'nginx.test': {},
  // Written into its scratch stack by scripts/test-upgrade.sh
  'upgrade-test': {},
  kong: {},
  envoy: {},
  pg15: {},
  pg17: {},
} as const satisfies Record<string, { add?: readonly string[]; remove?: readonly string[] }>

type OverrideName = keyof typeof OVERRIDES
type AddedService = Extract<(typeof OVERRIDES)[OverrideName], { add: unknown }>['add'][number]

/** A compose service that stays up in at least one config. */
export type Service = (typeof BASE_SERVICES)[number] | AddedService

export interface StackConfig {
  /** Short names of the active override files, for example `logs` or `kong`. */
  overrides: string[]
  /** Override files the suite has no entry for. They may add services it does not know. */
  unknownOverrides: string[]
  /** Compose services that stay up in this config. */
  services: Service[]
  gateway: Gateway
  /** The reverse proxy in front of the gateway and Studio. */
  proxy: Proxy | null
  pooler: Pooler
  storageBackend: StorageBackend
}

function overrideName(file: string): string {
  return /(?:^|\/)docker-compose\.([^/]+)\.ya?ml$/.exec(file)?.[1] ?? file
}

function isKnown(name: string): name is OverrideName {
  return Object.hasOwn(OVERRIDES, name)
}

/**
 * Describes the running config from the `COMPOSE_FILE` list. It needs no
 * Docker, so it also works against a remote stack.
 */
export function stackConfig(files: string[] = composeFiles()): StackConfig {
  const overrides = files.filter((file) => file !== 'docker-compose.yml').map(overrideName)
  const services = new Set<Service>(BASE_SERVICES)
  for (const name of overrides) {
    if (!isKnown(name)) continue
    const change: { add?: readonly Service[]; remove?: readonly Service[] } = OVERRIDES[name]
    for (const service of change.add ?? []) services.add(service)
    for (const service of change.remove ?? []) services.delete(service)
  }
  return {
    overrides,
    unknownOverrides: overrides.filter((name) => !isKnown(name)),
    services: [...services],
    gateway: overrides.includes('kong') ? 'kong' : 'envoy',
    proxy: proxy(files),
    pooler: overrides.includes('pgbouncer') ? 'pgbouncer' : 'supavisor',
    storageBackend: overrides.includes('rustfs')
      ? 'rustfs'
      : overrides.includes('s3')
        ? 'minio'
        : 'file',
  }
}

export const config = stackConfig()
