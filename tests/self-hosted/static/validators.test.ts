import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, test } from 'vitest'
import { parse } from 'yaml'

import type { CommandResult } from '../helpers/command.ts'
import {
  BASE_FILE,
  compose,
  type Container,
  type Mount,
  outcome,
  pullImage,
  runContainer,
  scratchDir,
  staticNeed,
  tail,
} from '../helpers/static.ts'
import { describeWhen } from '../helpers/when.ts'

// The stack mounts config files into five images that are not Supabase's:
// Envoy, Kong, nginx, Caddy and Vector. Each image can check a config
// without serving it. A case runs the service the way its compose file
// defines it (image, environment, mounts, entrypoint, command) and swaps
// only its last step, the start of the server, for that check. So a config
// is checked in the form the service's own start-up renders it.
//
// No stack is needed, and no `.env`: a value that a compose file takes from
// `.env` becomes a made-up one. Containers run without a network.

interface ComposeVolume {
  type: string
  source: string
  target: string
}

interface ComposeService {
  image?: string
  container_name?: string
  networks?: Record<string, { aliases?: string[] } | null> | null
  environment?: Record<string, string | number | boolean | null>
  volumes?: ComposeVolume[]
  entrypoint?: string[] | null
  command?: string[] | null
}

type Services = Record<string, ComposeService>

/** The services of the base file with these overrides, as written: no variable is filled in. */
async function composeServices(overrides: string[]): Promise<Services> {
  const files = [BASE_FILE, ...overrides]
  const result = await compose(files, ['config', '--no-interpolate', '--format', 'json'])
  if (result.code !== 0) {
    throw new Error(`docker compose config ${outcome(result)}:\n${tail(result, 10)}`)
  }
  return (JSON.parse(result.stdout) as { services: Services }).services
}

// `$$` is how a compose file writes a dollar sign for the container. Any
// other `$` reads a variable.
const readsVariable = (text: string) => text.replaceAll('$$', '').includes('$')
const literal = (text: string) => text.replaceAll('$$', '$')

// A variable that compose lets be empty: `${NAME:-}`.
const OPTIONAL = /^\$\{[A-Za-z_][A-Za-z0-9_]*:-\}$/

// Made-up values have the name of their variable in them, so each is
// distinct. Two variables need the form of what they stand for.
const SHAPED: Record<string, string> = {
  PROXY_DOMAIN: 'proxy.example.com',
  SUPABASE_PUBLIC_URL: 'https://supabase.example.com',
}

/**
 * The environment of the service's container. A value that the compose file
 * sets itself is kept. With `withoutOptional`, the variables that may be
 * empty are empty, as on an install whose `.env` lacks them.
 */
function containerEnv(service: ComposeService, withoutOptional = false): Record<string, string> {
  const env: Record<string, string> = {}
  for (const [name, raw] of Object.entries(service.environment ?? {})) {
    if (raw === null) continue
    const text = String(raw)
    if (!readsVariable(text)) env[name] = literal(text)
    else if (withoutOptional && OPTIONAL.test(text)) env[name] = ''
    else env[name] = SHAPED[name] ?? `made-up-${name.toLowerCase()}`
  }
  return env
}

/** The files and directories of `docker/` that the service mounts. */
function configMounts(service: ComposeService): Mount[] {
  const mounts = (service.volumes ?? []).filter(
    (volume) => volume.type === 'bind' && !readsVariable(volume.source)
  )
  for (const { source } of mounts) {
    // Docker would create a missing path as an empty directory.
    if (!existsSync(source)) throw new Error(`A compose file mounts ${source}, which is missing`)
  }
  return mounts.map(({ source, target }) => ({ source, target }))
}

/** What compose starts in the container: the entrypoint, then the command. */
function startCommand(service: ComposeService): string[] {
  return [...(service.entrypoint ?? []), ...(service.command ?? [])].map(literal)
}

/** Every name a service answers to on the stack network: its own, its container's, its aliases. */
function hostNames(services: Services): string[] {
  const names = Object.entries(services).flatMap(([name, service]) => [
    name,
    service.container_name,
    ...Object.values(service.networks ?? {}).flatMap((network) => network?.aliases ?? []),
  ])
  return [...new Set(names.filter((name) => name !== undefined))]
}

const dir = scratchDir()

/**
 * Writes a file that a container mounts. The mode is set, not left to the
 * umask of the caller: the user in the container is another one.
 */
function mountFile(name: string, text: string, mode: number): string {
  const file = join(dir(), name)
  writeFileSync(file, text)
  chmodSync(file, mode)
  return file
}

interface Validator {
  /** Also the middle of the variable that overrides the tag: `SELF_HOSTED_<NAME>_TAG`. */
  name: 'envoy' | 'kong' | 'nginx' | 'caddy' | 'vector'
  /** The override file that has the service. None for the gateway of the base file. */
  overrides: string[]
  service: string
  /** What the image prints when it accepts a config. */
  accepted: RegExp
}

interface Prepared {
  image: string
  /** The image, and where its tag comes from when it is not the pinned one. */
  label: string
  service: ComposeService
  /** Every name of the config's services. A proxy config names some of them as upstreams. */
  names: string[]
}

const pulls = new Map<string, Promise<void>>()

async function prepare(validator: Validator): Promise<Prepared> {
  const services = await composeServices(validator.overrides)
  const service = services[validator.service]
  if (service?.image === undefined) {
    throw new Error(`The compose files have no image for the service ${validator.service}`)
  }
  const variable = `SELF_HOSTED_${validator.name.toUpperCase()}_TAG`
  const tag = process.env[variable]
  const image = tag
    ? `${service.image.replace(/@.*$/, '').replace(/:[^:/]+$/, '')}:${tag}`
    : service.image
  const label = tag ? `${image} (tag from ${variable})` : image

  // A pinned tag is pulled when it is missing. A tag from the variable is
  // asked for again: it names an image that is being tried out, and the
  // registry may have a newer one under that tag.
  if (!pulls.has(image)) pulls.set(image, pullImage(image, Boolean(tag)))
  await pulls.get(image)
  return { image, label, service, names: hostNames(services) }
}

// A validator repeats a warning for every place it applies to. Each is
// shown once, because a newer image often announces here what it will
// refuse later.
function warnings(result: CommandResult): string[] {
  const found = new Set<string>()
  for (const line of `${result.stdout}\n${result.stderr}`.split('\n')) {
    const option = /deprecated option '[^']+'/.exec(line)
    if (option !== null) found.add(option[0])
    else if (/deprecated|deprecation|warn/i.test(line) || /^\s*~ /.test(line))
      found.add(line.trim().slice(0, 200))
  }
  return [...found]
}

function assertAccepted(validator: Validator, label: string, result: CommandResult): void {
  const noted = warnings(result).map((warning) => `\n  warning: ${warning}`)
  console.log(`${validator.name}: ${label}${noted.join('')}`)

  if (result.code === 0 && validator.accepted.test(`${result.stdout}\n${result.stderr}`)) return
  const ended =
    result.code === 0 ? 'ended without the line that says the config is accepted' : outcome(result)
  throw new Error(`${label} did not accept the config: its check ${ended}\n${tail(result, 15)}`)
}

const ENVOY: Validator = {
  name: 'envoy',
  overrides: [],
  service: 'api-gw',
  accepted: /configuration '[^']+' OK/,
}
const KONG: Validator = {
  name: 'kong',
  overrides: ['docker-compose.kong.yml'],
  service: 'api-gw',
  accepted: /parse successful/,
}
const NGINX: Validator = {
  name: 'nginx',
  overrides: ['docker-compose.nginx.yml'],
  service: 'nginx',
  accepted: /test is successful/,
}
const CADDY: Validator = {
  name: 'caddy',
  overrides: ['docker-compose.caddy.yml'],
  service: 'caddy',
  accepted: /Valid configuration/,
}
const VECTOR: Validator = {
  name: 'vector',
  overrides: ['docker-compose.logs.yml'],
  service: 'vector',
  accepted: /Validated/,
}

// Runs the service's start command with an `envoy` first on the PATH that
// checks the bootstrap it is started with, where the real one would serve
// it. Then prints the listeners file that the entrypoint wrote.
const RENDER_LISTENERS = `
set -e
listeners=$1
shift
real=$(command -v envoy)
stub=$(mktemp -d)
cat > "$stub/envoy" <<STUB
#!/bin/sh
echo "envoy was started with: \\$*" >&2
exec $real --mode validate "\\$@" >&2
STUB
chmod +x "$stub/envoy"
PATH="$stub:$PATH" "$@" >&2
cat "$listeners"
`

// What the stub prints: the bootstrap is the file after `-c`.
const STARTED_WITH = /^envoy was started with: .*-c (\S+)/m

interface EnvoyResources {
  resources?: Record<string, unknown>[]
}

// A resource of a file that Envoy watches says what it is. In a bootstrap
// its place says that.
function untyped(file: EnvoyResources, kind: 'Cluster' | 'Listener'): Record<string, unknown>[] {
  return (file.resources ?? []).map(({ '@type': type, ...resource }) => {
    if (typeof type !== 'string' || !type.endsWith(`.${kind}`)) {
      throw new Error(`Expected a ${kind}, and found a resource of type ${String(type)}`)
    }
    return resource
  })
}

/**
 * The stack's bootstrap tells Envoy to read its clusters and listeners from
 * two files after it has started. Envoy's validate mode ends before that, so
 * it accepts the bootstrap whatever the two files hold. The check therefore
 * has two parts: the bootstrap as the gateway starts Envoy with it, and one
 * that has the clusters and the rendered listeners in it.
 */
async function validateEnvoy(withoutOptional: boolean): Promise<void> {
  const { image, label, service } = await prepare(ENVOY)
  const mounts = configMounts(service)
  const mounted = (target: string) => {
    const mount = mounts.find((candidate) => candidate.target === target)
    if (mount === undefined) throw new Error(`The gateway mounts no file at ${target}`)
    return readFileSync(mount.source, 'utf8')
  }

  // Where the listeners file is rendered to is only known from the
  // bootstrap, and which file that is only from the entrypoint. So the
  // entrypoint runs once to say how it starts Envoy, and once more to print
  // the listeners.
  const start = (listeners: string) =>
    runContainer({
      image,
      env: containerEnv(service, withoutOptional),
      mounts,
      entrypoint: '/bin/sh',
      args: ['-c', RENDER_LISTENERS, 'render', listeners, ...startCommand(service)],
    })
  const first = await start('/dev/null')
  const bootstrapPath = STARTED_WITH.exec(first.stderr)?.[1]
  if (bootstrapPath === undefined) {
    throw new Error(
      `The gateway's entrypoint did not start Envoy with a bootstrap: it ${outcome(first)}\n` +
        tail(first, 10)
    )
  }
  assertAccepted(ENVOY, `${label}, the bootstrap`, first)

  const { dynamic_resources: watched, ...bootstrap } = parse(mounted(bootstrapPath))
  const clustersPath = String(watched?.cds_config?.path_config_source?.path)
  const listenersPath = String(watched?.lds_config?.path_config_source?.path)

  const rendered = await start(listenersPath)
  if (rendered.code !== 0) {
    throw new Error(`The gateway's entrypoint ${outcome(rendered)}:\n${tail(rendered, 10)}`)
  }
  const merged = JSON.stringify({
    ...bootstrap,
    static_resources: {
      clusters: untyped(parse(mounted(clustersPath)), 'Cluster'),
      listeners: untyped(parse(rendered.stdout), 'Listener'),
    },
  })
  const name = `envoy-bootstrap${withoutOptional ? '-without-optional' : ''}.json`
  const target = '/validate/bootstrap.json'
  const result = await runContainer({
    image,
    env: {},
    mounts: [{ source: mountFile(name, merged, 0o644), target }],
    args: ['--mode', 'validate', '-c', target],
  })
  assertAccepted(ENVOY, `${label}, the clusters and the listeners`, result)
}

// The gateway's entrypoint renders kong.yml and hands over to the entrypoint
// of the image, which starts Kong. This stands in for that one.
const KONG_ENTRYPOINT = '/entrypoint.sh'
const KONG_PARSE = `#!/bin/sh
exec kong config parse "$KONG_DECLARATIVE_CONFIG"
`

async function validateKong(withoutOptional: boolean): Promise<void> {
  const { image, label, service } = await prepare(KONG)
  const [entrypoint, ...args] = startCommand(service)
  const result = await runContainer({
    image,
    env: containerEnv(service, withoutOptional),
    mounts: [
      ...configMounts(service),
      { source: mountFile('kong-config-parse.sh', KONG_PARSE, 0o755), target: KONG_ENTRYPOINT },
    ],
    entrypoint,
    args,
  })
  assertAccepted(KONG, label, result)
}

// The service's command writes the password file, renders the template and
// calls the start script of the image. That script links what is in
// user_conf.d into nginx's config directory, gets a certificate and starts
// nginx. This one links the files, makes what the template expects to find
// (a certificate that lasts a day, its chain, DH parameters) and lets nginx
// test the config. A test that passes says little when nginx never loaded
// the rendered file, so the config nginx tested has to have the stack's
// server in it.
const NGINX_START = '/scripts/start_nginx_certbot.sh'
const NGINX_TEST = `#!/bin/bash
set -e
live="/etc/letsencrypt/live/\${PROXY_DOMAIN}"
mkdir -p "$live" /etc/letsencrypt/dhparams
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj "/CN=\${PROXY_DOMAIN}" \\
  -keyout "$live/privkey.pem" -out "$live/fullchain.pem" 2>/dev/null
cp "$live/fullchain.pem" "$live/chain.pem"
openssl dhparam -dsaparam -out /etc/letsencrypt/dhparams/dhparam.pem 2048 2>/dev/null
find /etc/nginx/user_conf.d -type f -exec ln -s {} /etc/nginx/conf.d/ \\;
nginx -t
if ! nginx -T 2>/dev/null | grep -q "server_name \${PROXY_DOMAIN};"; then
  echo "nginx loaded no server for \${PROXY_DOMAIN}: the rendered template is not part of its config" >&2
  exit 1
fi
`

async function validateNginx(): Promise<void> {
  const { image, label, service, names } = await prepare(NGINX)
  const result = await runContainer({
    image,
    env: containerEnv(service),
    mounts: [
      ...configMounts(service),
      { source: mountFile('nginx-test.sh', NGINX_TEST, 0o755), target: NGINX_START },
    ],
    // nginx looks up the host of every upstream when it loads a config, and
    // no other service runs here.
    hosts: names,
    args: startCommand(service),
  })
  assertAccepted(NGINX, label, result)
}

// The service's command hashes the dashboard password, writes the file that
// the Caddyfile imports and ends with `caddy run`. With this `caddy` first
// on the PATH, `run` becomes `validate` with the same options, and every
// other subcommand is the real one.
const CADDY_VALIDATE = `
set -e
real=$(command -v caddy)
stub=$(mktemp -d)
cat > "$stub/caddy" <<STUB
#!/bin/sh
if [ "\\$1" = run ]; then
  shift
  exec $real validate "\\$@"
fi
exec $real "\\$@"
STUB
chmod +x "$stub/caddy"
PATH="$stub:$PATH" exec "$@"
`

async function validateCaddy(): Promise<void> {
  const { image, label, service } = await prepare(CADDY)
  const result = await runContainer({
    image,
    env: containerEnv(service),
    mounts: configMounts(service),
    entrypoint: '/bin/sh',
    args: ['-c', CADDY_VALIDATE, 'validate', ...startCommand(service)],
  })
  assertAccepted(CADDY, label, result)
}

async function validateVector(): Promise<void> {
  const { image, label, service } = await prepare(VECTOR)
  const command = startCommand(service)
  const config = command[command.indexOf('--config') + 1]
  if (!command.includes('--config') || config === undefined) {
    throw new Error('The command of the vector service no longer names its config with --config')
  }
  const result = await runContainer({
    image,
    env: containerEnv(service),
    mounts: configMounts(service),
    // Without the checks that need the sources and sinks to be reachable.
    args: ['validate', '--no-environment', config],
  })
  assertAccepted(VECTOR, label, result)
}

// The first run on a host pulls the image, which can take minutes. The
// steps of a case have shorter limits of their own that add up to less.
const TIMEOUT = { timeout: 480_000 }

describeWhen(staticNeed.compose(), staticNeed.docker())(
  'the pinned images accept the config the stack mounts',
  () => {
    describe('Envoy', () => {
      test(
        'accepts its bootstrap, the clusters and the listeners that the gateway renders',
        TIMEOUT,
        () => validateEnvoy(false)
      )
      test('accepts them as rendered for a .env without sb_ keys', TIMEOUT, () =>
        validateEnvoy(true)
      )
    })

    describe('Kong', () => {
      test('accepts the kong.yml that the gateway renders', TIMEOUT, () => validateKong(false))
      test('accepts it as rendered for a .env without sb_ keys', TIMEOUT, () => validateKong(true))
    })

    describe('nginx', () => {
      test('accepts the config that the service renders from its template', TIMEOUT, () =>
        validateNginx()
      )
    })

    describe('Caddy', () => {
      test('accepts the Caddyfile with the password file of the dashboard', TIMEOUT, () =>
        validateCaddy()
      )
    })

    describe('Vector', () => {
      test('accepts vector.yml', TIMEOUT, () => validateVector())
    })
  }
)
