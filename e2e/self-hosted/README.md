# Self-hosted Supabase tests

A Vitest suite that checks a running self-hosted Supabase stack (the Docker Compose setup in [`docker/`](../../docker)) from the outside: through its API gateway, with the same clients an app uses, and, where it helps, through Docker on the same host.

The suite never starts, stops or reconfigures a stack. You start one, then point the suite at it. That keeps the same tests usable against a CI stack, a stack on your machine, or a remote server.

Read this file before you add or change a test. It holds the conventions the whole suite follows.

## Run it

You need Docker, the Node.js version in [`.nvmrc`](../../.nvmrc) and pnpm.

```sh
# 1. Start a stack (skip this if one is running)
cd docker
cp .env.example .env
sh utils/generate-keys.sh --update-env
sh utils/add-new-auth-keys.sh --update-env
sh run.sh config add logs        # optional: add any override files first
sh run.sh start
cd ..

# 2. Run the suite against it
pnpm install
pnpm test:self-hosted
```

Extra arguments go to Vitest:

```sh
pnpm test:self-hosted smoke/health          # one file
pnpm test:self-hosted -t 'Studio dashboard' # tests by name
```

To test a stack that lives in another directory, set `SELF_HOSTED_DIR`:

```sh
SELF_HOSTED_DIR=/srv/supabase/docker pnpm test:self-hosted
```

## Configuration

Everything the suite knows about the stack comes from the stack's `.env` and from these variables:

| Variable                 | Meaning                                                                                                                                                             | Default                                       |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `SELF_HOSTED_DIR`        | The stack's `docker/` directory. Its `.env` is the source of keys, ports and `COMPOSE_FILE`. A relative path is resolved against the directory you run `pnpm` from. | `docker/` of this checkout                    |
| `SELF_HOSTED_BASE_URL`   | Base URL of the stack                                                                                                                                               | `SUPABASE_PUBLIC_URL` from the stack's `.env` |
| `SELF_HOSTED_DOCKER`     | `0` turns the Docker tier off. `1` requires it: the run fails at the start when Docker or the stack's containers are missing.                                       | detected                                      |
| `SELF_HOSTED_DISRUPTIVE` | `1` enables tests that restart containers or crash workers                                                                                                          | off                                           |
| `SELF_HOSTED_SLOW`       | `1` enables slow cases (over about 30 seconds)                                                                                                                      | off                                           |

Two things must be true about the stack's `.env`:

- **`COMPOSE_FILE` lists the files the stack was started with.** The suite derives the running config from it: which services exist, which gateway, which pooler, which Storage backend. `sh run.sh config add <name>` maintains that list. With the Docker tier on, the suite compares the list with the stack's containers before the first test and stops when they differ, for example when the stack was started with `docker compose -f ...` flags that `.env` doesn't know about. Without the Docker tier nothing can check this. As for `docker compose` itself, a `COMPOSE_FILE` in your shell's environment wins over the one in `.env`.
- **It has both key sets**: `SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY` (from `utils/add-new-auth-keys.sh`), and the legacy `ANON_KEY` and `SERVICE_ROLE_KEY`.

At the start of a run the suite prints the stack it found: base URL, directory, compose files, the derived config and whether the Docker tier is on. When the stack can't be tested (no `.env`, a missing key, nothing answers at the base URL, containers that don't match `COMPOSE_FILE`), the run stops there with one message that says what to fix.

## Tiers and flags

- **Black-box.** Needs the base URL and the stack's `.env`. Works against a remote stack when you have a copy of its `.env`.
- **Docker tier.** Needs Docker on this host and the stack's containers and directory on it: container state, logs, `psql` in the database container, a throwaway Edge Function in `volumes/functions`. On by default when they are found.
- **Disruptive.** Restarts a container or crashes a worker. Off unless `SELF_HOSTED_DISRUPTIVE=1`. Never set it for a stack that serves real users.
- **Slow.** Takes longer than about 30 seconds. Off unless `SELF_HOSTED_SLOW=1`.

A test that cannot run is skipped, never failed, and the reason is part of its reported name:

```text
↓ every service of the config is up and healthy [skipped: needs the Docker tier: SELF_HOSTED_DOCKER=0]
```

## Layout

```text
helpers/   shared code: every test file builds on these
smoke/     tests against a live stack (the `smoke` Vitest project)
```

| Helper                    | What it gives you                                                                                                                                                        |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `helpers/env.ts`          | The stack's `.env`, read as written (no variable expansion): `baseUrl`, `keys`, `dashboard`, `ports`, `stackVar()`. Also `flags`, and `redact()` to mask secrets in text |
| `helpers/clients.ts`      | supabase-js clients (`publishableClient()`, `secretClient()`, `legacyClients`), `gatewayFetch()` for raw requests, header helpers for keys and dashboard basic auth      |
| `helpers/config.ts`       | The table that maps override files to services, and the `config` derived from it. Update it when a compose file adds or removes a service                                |
| `helpers/services.ts`     | `config` (services, gateway, pooler, Storage backend), `need.*` requirements, `testWhen()` and `describeWhen()`                                                          |
| `helpers/docker.ts`       | Docker tier: `compose()`, `composeOrThrow()`, `stackContainers()`, `declaredServices()`, `psql()`                                                                        |
| `helpers/ready.ts`        | `waitForGateway()` after a restart or recreate, `waitFor()` for anything that settles a moment later                                                                     |
| `helpers/names.ts`        | `uniqueName()`, `uniqueSqlName()` and the cleanup registry `onCleanup()`                                                                                                 |
| `helpers/functions.ts`    | Docker tier: `createFunction()` writes a throwaway Edge Function into the stack's `volumes/functions` and registers its removal                                          |
| `helpers/global-setup.ts` | Runs once per run: checks that the base URL answers, detects the Docker tier. Read-only                                                                                  |
| `helpers/setup.ts`        | Runs in every test file: executes the cleanup registry when the file ends                                                                                                |

## Groups

| Group  | File                   | Covers                                                                                                                                                                                                                                          |
| ------ | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Health | `smoke/health.test.ts` | The gateway serves every upstream, Studio's basic auth, every service of the config is healthy                                                                                                                                                  |
| Logs   | `smoke/logs.test.ts`   | Needs the `analytics` service. Studio's log queries for every table Vector ships to, the arrival of gateway, Auth and Edge Functions logs, requests for analytics end at the dashboard's sign-in, Logflare's health, no batch dropped by Vector |

## Rules

### Keys: `sb_` first

Tests use `SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY`. That is what `keys.publishable`, `keys.secret`, `publishableClient()` and `secretClient()` give you. An `sb_` key is sent in the `apikey` header only (`apiKeyHeaders()`).

The legacy JWT keys (`keys.legacy`, `legacyClients`, `legacyKeyHeaders()`) are for compatibility cases, which say so in their name. A legacy key is sent as `apikey` plus `Authorization: Bearer`.

### Clients: `fetch` for the gateway, SDKs for features

- When the status code or a header is the contract (routing, auth, CORS, error mapping), use `gatewayFetch()`. It sends one request, follows no redirect, retries nothing and returns status, headers and body.
- When a feature is the contract (upload a file, receive a change, run a query), use the client an app would use, starting with `@supabase/supabase-js`.

### Safety: leave the stack as you found it

- Every object a test creates has a name from `uniqueName()` or `uniqueSqlName()`. Both start with `sh-test`.
- Register the removal with `onCleanup()` right after the object exists, before the first assertion. Removals run when the file ends, newest first, also after a failure. A removal that throws, takes longer than 15 seconds or resolves with an `error` (the way supabase-js reports one) fails the file.
- Close a connection that removals need with `onCleanup()` too, registered before them, not in an `afterAll` hook: the hooks of a file run before its removals.
- A throwaway Edge Function comes from `createFunction()`, which names it and registers its removal. Wait until it answers before you assert on it: the first request starts its worker.
- Don't change a setting or data that the test didn't create.
- Anything that restarts a container or interrupts a service needs `need.disruptive()`, and it waits with `waitForGateway()` before it returns.

### Output: no secrets

CI logs are public. Tests never print a key, token, password or signed URL, also not in a failure message:

- Assert on a status, a length or a boolean, not on a value that contains a secret. `expect(token).toBe(otherToken)` prints both on failure.
- Text built from a response body, a command line or an error goes through `redact()` first. `addSecret()` registers a value created at run time.
- Don't put log lines of the stack into an assertion or a message: a logged request can carry a token in its query string. Compare a status, a count, or fields you selected by name.
- Test data uses made-up values.

### Skips: requirements, not branches

A test states what it needs, and is skipped with that reason when the stack doesn't have it. There is no `if (config...)` around tests and no per-config test list in CI.

```ts
import { describeWhen, need, testWhen } from '../helpers/services.ts'

describeWhen(need.service('analytics'))('logs', () => {
  testWhen(need.docker())('...', async () => {})
  testWhen(need.docker(), need.disruptive())('...', async () => {})
})
```

`testWhen()` and `describeWhen()` take a direct call, `.each` or `.for`, like `test` and `describe`. Other modifiers (`.skipIf`, `.runIf`, `.extend`, `.only`) throw: they would drop the skip. To combine conditions, pass several requirements. Any string works as a requirement: it is the reason that is shown.

The body of a skipped `describeWhen()` still runs when Vitest collects the file, only its tests and hooks don't. Keep lookups that can throw in a config the group skips in (`requireStackVar()`, a row for another gateway) inside tests and hooks.

Expectations that differ between Envoy and Kong belong in the table rows, keyed by `config.gateway`. Use `need.gateway()` only for a case that exists for one gateway.

### Order: one file at a time, nothing concurrent

All files share one stack. Files run one after another in a fixed order: `smoke/health.test.ts` first, then by path. Don't use `test.concurrent` or `describe.concurrent`.

Wait for a condition, not for a duration: `waitFor()` polls until something is true, `waitForGateway()` until the gateway serves every upstream again. `waitForGateway()` only says that the gateway reaches each service. After you restart a service, also wait for what your test needs from it.

A `compose()` command is stopped after 25 seconds by default, which is below the default test timeout of 30 seconds, so a command can't outlive its test and overlap with the next one. A test that needs longer raises both: the test's `timeout` and the command's `timeoutMs`.

## Add a test

1. Find the group it belongs to. A new row in an existing table is better than a new test, and a new test is better than a new file.
2. State its requirements with `testWhen()` or `describeWhen()`.
3. Create only prefixed objects, and register their removal.
4. State what makes it fail: run it against a stack where the behavior is broken (an older image, a stopped service, a changed setting) and check that it fails for that reason.
5. Run `pnpm test:self-hosted` against the `default` config and against every config the test has a requirement for.
6. Check the package: `pnpm --filter e2e-self-hosted run typecheck`, `pnpm --filter e2e-self-hosted run lint` and `pnpm exec oxfmt --check e2e/self-hosted`.

## Port a shell check

The scripts in [`docker/tests`](../../docker/tests) are moving into this suite. When you port one:

- Port the behavior that is checked, one shell check at a time, and keep a list that maps each check to the test that replaces it or says why it was dropped. Put the list in the pull request.
- Keep the shell script running next to the suite until the port has passed in every config. Remove the script in a separate commit.
- New checks go into the suite, not into a shell script.
