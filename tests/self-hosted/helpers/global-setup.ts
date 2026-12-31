import type { TestProject } from 'vitest/node'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// Any HTTP answer counts, whatever its status. Only a connection that cannot
// be made means there is no stack to test.
async function assertBaseUrlAnswers(
  baseUrl: string,
  source: string,
  redact: (text: string) => string
) {
  let failure = ''
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      await fetch(baseUrl, { redirect: 'manual', signal: AbortSignal.timeout(10_000) })
      return
    } catch (error) {
      const cause = error instanceof Error ? error.cause : undefined
      failure = redact(cause instanceof Error ? cause.message : String(error))
      await sleep(1000)
    }
  }
  throw new Error(
    `Nothing answers at ${baseUrl}, taken from ${source} (${failure}). ` +
      (/certificate/i.test(failure)
        ? `For a certificate from a private CA, set NODE_EXTRA_CA_CERTS to the CA's file. `
        : '') +
      `The suite never starts a stack: ` +
      `start one first, then point SELF_HOSTED_DIR at its docker/ directory, ` +
      `or set SELF_HOSTED_BASE_URL to the address it answers on.`
  )
}

async function inspectStack(project: TestProject): Promise<void> {
  if (process.env.SELF_HOSTED_DISPOSABLE !== '1') {
    throw new Error(
      'Smoke and upgrade tests modify data. Use a disposable stack and set SELF_HOSTED_DISPOSABLE=1.'
    )
  }
  // Imported here, not at the top: env.ts reads the stack's .env when it
  // loads, and a missing file should end the run with the message below.
  const { assertCredentials, baseUrl, baseUrlSource, composeFiles, flags, redact, stackDir } =
    await import('./env.ts')
  const { config } = await import('./config.ts')
  const { configDifferences, detectDockerTier } = await import('./docker.ts')

  const expected = process.env.SELF_HOSTED_EXPECT_CONFIG
  if (expected) {
    const actual = config.overrides.filter((name) => name !== 'nginx.test').join('-') || 'default'
    if (actual !== expected) {
      throw new Error(`Expected the ${expected} config, but COMPOSE_FILE selects ${actual}.`)
    }
  }

  assertCredentials()
  await assertBaseUrlAnswers(baseUrl, baseUrlSource, redact)

  const dockerTier = await detectDockerTier()
  if (flags.docker === '1' && !dockerTier.available) {
    throw new Error(`SELF_HOSTED_DOCKER=1, but the Docker tier cannot run: ${dockerTier.reason}`)
  }
  if (dockerTier.available) {
    // Skips and gateway-specific expectations follow the config derived from
    // COMPOSE_FILE. If the containers say otherwise, every result would be
    // about the wrong config, so the run stops here.
    const differences = await configDifferences()
    if (differences.length > 0) {
      throw new Error(
        `The stack's containers don't match COMPOSE_FILE=${composeFiles().join(':')}:\n` +
          differences.map((line) => `  - ${line}\n`).join('') +
          `The suite derives the config under test from COMPOSE_FILE in the stack's .env. ` +
          `List the override files the stack was started with: sh run.sh config add <name>.`
      )
    }
  }
  project.provide('dockerTier', dockerTier)

  const docker = dockerTier.available ? 'on' : `off (${dockerTier.reason})`
  console.log(
    `\nSelf-hosted stack: ${baseUrl}\n` +
      `  directory:   ${stackDir}\n` +
      `  compose:     ${composeFiles().join(', ')}\n` +
      `  config:      ${config.gateway}, ${config.pooler}, ${config.storageBackend} storage\n` +
      `  Docker tier: ${docker}\n` +
      `  disruptive:  ${flags.disruptive ? 'on' : 'off'}, slow: ${flags.slow ? 'on' : 'off'}\n`
  )
}

/**
 * Runs once before any test file. It only reads: the stack's `.env`, the base
 * URL and the state of Docker. Nothing is started, stopped or changed here.
 */
export async function setup(project: TestProject): Promise<void> {
  try {
    await inspectStack(project)
  } catch (error) {
    // Without a stack no test can run. Exit with the one message that says
    // what to fix: a thrown error would be reported next to "no test files
    // found", which hides it.
    const message = error instanceof Error ? error.message : String(error)
    console.error(`\nCannot run the self-hosted suite.\n${message}\n`)
    process.exit(1)
  }
}
