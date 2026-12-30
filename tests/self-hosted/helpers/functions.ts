import { rmSync } from 'node:fs'
import { chmod, mkdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import { gatewayFetch, type GatewayResponse } from './clients.ts'
import { composeOrThrow } from './docker.ts'
import { stackDir, stackVar } from './env.ts'
import { onCleanup, uniqueName } from './names.ts'
import { waitFor } from './ready.ts'
import { need } from './services.ts'

// The directories of the functions that exist right now. The cleanup registry
// removes them when the file ends, which an interrupted run never reaches. So
// when the process is told to stop, they are removed on the spot, and the
// signal is passed on to whatever would have handled it.
const directories = new Set<string>()
let watchingSignals = false

function removeOnInterrupt(dir: string): void {
  directories.add(dir)
  if (watchingSignals) return
  watchingSignals = true
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) {
    process.once(signal, () => {
      for (const left of directories) rmSync(left, { recursive: true, force: true })
      process.kill(process.pid, signal)
    })
  }
}

/**
 * Writes a throwaway Edge Function into the stack's `volumes/functions` and
 * returns its name. The function is served at `/functions/v1/<name>` and is
 * removed when the test file ends.
 *
 * Docker tier: the stack's files must be on this host, so a test that calls
 * this needs `need.docker()`. The first request to a new function starts its
 * worker, which can take a few seconds.
 */
export async function createFunction(label: string, source: string): Promise<string> {
  const name = uniqueName(label)
  const dir = join(stackDir, 'volumes', 'functions', name)
  onCleanup(`function ${name}`, async () => {
    await rm(dir, { recursive: true, force: true })
    directories.delete(dir)
  })
  removeOnInterrupt(dir)
  await mkdir(dir)
  await writeFile(join(dir, 'index.ts'), source)
  // Readable whatever the umask of this process is: the runtime in the
  // container can run as another user than the one that owns the files.
  await chmod(dir, 0o755)
  await chmod(join(dir, 'index.ts'), 0o644)
  return name
}

/**
 * Waits until a function answers. It asks with `OPTIONS`, which needs no key
 * even when the stack verifies JWTs. For a function that answers `OPTIONS`
 * with anything but 404 or a 5xx status, as `Deno.serve` handlers normally do.
 */
export async function waitForFunction(name: string): Promise<void> {
  let last = 'no response'
  try {
    await waitFor(
      `the function ${name} to answer`,
      async () => {
        try {
          const { status } = await gatewayFetch(`/functions/v1/${name}`, {
            method: 'OPTIONS',
            timeoutMs: 10_000,
          })
          last = `status ${status}`
          return status === 404 || status >= 500 ? undefined : true
        } catch (error) {
          last = (error as Error).message
          return undefined
        }
      },
      { timeoutMs: 45_000 }
    )
  } catch (error) {
    throw new Error(`${(error as Error).message}. The last attempt got: ${last}`)
  }
}

let verifiesJwt: Promise<boolean> | undefined

/**
 * Whether the functions router verifies a JWT before it calls a function
 * (`FUNCTIONS_VERIFY_JWT`). With the Docker tier the value comes from the
 * container, which is what counts when `.env` was edited after the start.
 */
export function routerVerifiesJwt(): Promise<boolean> {
  verifiesJwt ??= (async () => {
    if (need.docker() !== null) return stackVar('FUNCTIONS_VERIFY_JWT') === 'true'
    const value = await composeOrThrow(['exec', '-T', 'functions', 'printenv', 'VERIFY_JWT'])
    return value.trim() === 'true'
  })()
  return verifiesJwt
}

/**
 * Who answered a request to a function. The router names its own answers in
 * `sb-error-code`, with one code for an error that a function threw. The
 * `@supabase/server` SDK in a function names its refusals in
 * `x-supabase-server-error`. A 401 with neither header is the gateway's.
 */
export function answeredBy(
  response: GatewayResponse
): 'the gateway' | 'the router' | 'the function' {
  const routerCode = response.headers.get('sb-error-code')
  if (routerCode !== null && routerCode !== 'EDGE_FUNCTION_ERROR') return 'the router'
  if (response.headers.has('x-supabase-server-error')) return 'the function'
  return response.status === 401 ? 'the gateway' : 'the function'
}
