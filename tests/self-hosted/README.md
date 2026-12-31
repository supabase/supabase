# Self-hosted Supabase tests

A Vitest suite for the self-hosted stack in [`docker/`](../../docker). It has three projects:

- **smoke** checks a running stack from the outside: through its API gateway, with the clients an app uses, and, where it helps, through Docker on the same host.
- **static** checks the files of `docker/` themselves (compose files, `.env.example`, `update.sh`, the gateway and proxy config) and needs no stack.
- **upgrade** writes data before an update of a stack and reads it back after.

**Use a disposable stack for smoke and upgrade tests.** The suite creates users and data, changes database policies and can restart containers. Use fresh keys and volumes. A run stops at the start unless `SELF_HOSTED_DISPOSABLE=1` confirms that. For a basic check on a running installation, use [the user check](../../docker/tests/test-self-hosted.sh).

The code is the reference for what is tested and how: test names say what a file covers, and helpers are documented where they are defined. This file holds how to run the suite and the rules that the code can't state.

## Run it

You need Docker, the Node.js version in [`.nvmrc`](../../.nvmrc) and pnpm.

### Smoke tests

```sh
# 1. Start a fresh stack in a clean checkout with no existing .env or volumes
cd docker
cp .env.example .env
sh utils/generate-keys.sh --update-env
sh utils/add-new-auth-keys.sh --update-env
sh run.sh config add logs        # optional: add any override files first
sh run.sh start
cd ..

# 2. Run the suite against it
pnpm install
export SELF_HOSTED_DISPOSABLE=1
pnpm test:self-hosted:smoke
pnpm test:self-hosted:smoke health                  # one file
pnpm test:self-hosted:smoke -t 'Studio dashboard'   # tests by name
```

At the start of a run the suite prints the stack it found. When the stack can't be tested, the run stops there with one message that says what to fix.

### Static tests

```sh
pnpm test:self-hosted:static
pnpm test:self-hosted:static validators   # one file
```

They take about 30 seconds. They need Docker and the tools that the scripts in `docker/` use: `sh`, `git` (2.32 or newer), `jq`, `tar` and `openssl`.

### Upgrade tests

```sh
sh tests/self-hosted/scripts/test-upgrade.sh
```

[`scripts/test-upgrade.sh`](scripts/test-upgrade.sh) starts the previous release in a stack of its own, updates it with that release's `update.sh` to the `docker/` of your checkout, and checks that the update arrived (the version that `update.sh` recorded and the image of every container). Then it checks the result with the suite, the container log check and the user check. Stop any other self-hosted stack on the host first: container names and host ports are fixed, and the script refuses to start next to one. It takes about three minutes with the images at hand. Its header lists the options.

To run the steps yourself, around an update of a stack you started:

```sh
export SELF_HOSTED_DISPOSABLE=1
export SELF_HOSTED_STATE_DIR="$(mktemp -d)"
pnpm test:self-hosted:upgrade seed      # before the update
pnpm test:self-hosted:upgrade verify    # after it, any number of times
pnpm test:self-hosted:upgrade cleanup   # deletes the data and the saved state
```

The saved state holds a signed URL, valid for a day, and two random passwords. Keep it out of logs and artifacts. It is signed with the `POSTGRES_PASSWORD` in the stack's `.env`, so `verify` and `cleanup` refuse a file that was changed, or that was written for a stack with another password. Don't change that password between `seed` and `cleanup`.

### Behind Caddy or nginx

```sh
sh tests/self-hosted/scripts/setup-proxy.sh caddy   # or nginx
export SELF_HOSTED_DISPOSABLE=1
export NODE_EXTRA_CA_CERTS=...                      # the line the script prints
pnpm test:self-hosted:smoke
(cd docker && CURL_CA_BUNDLE="$NODE_EXTRA_CA_CERTS" sh tests/test-self-hosted.sh)
```

[`scripts/setup-proxy.sh`](scripts/setup-proxy.sh) puts a proxy with a local certificate for `https://localhost` in front of a stack. It changes the stack's `.env`, so it is for test stacks only, and it needs ports 80 and 443. Its header has the details. Set `NODE_EXTRA_CA_CERTS` before Vitest starts: Node reads it only at start-up.

## Configuration

Everything the suite knows about a stack comes from the stack's `.env` and from these variables. A relative path is resolved against the root of the checkout, also when you call `pnpm` from a directory below it.

| Variable                            | Meaning                                                                                                                                                           | Default                                                                    |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `SELF_HOSTED_DIR`                   | The stack's `docker/` directory. The smoke tests read its `.env`. The static tests check its files and never read its `.env`                                      | `docker/` of this checkout                                                 |
| `SELF_HOSTED_BASE_URL`              | Base URL of the stack. When its host differs from the one in `SUPABASE_PUBLIC_URL`, the S3 tests are skipped: Storage accepts a signed request only for that host | `SUPABASE_PUBLIC_URL`, or `https://<PROXY_DOMAIN>` behind a proxy override |
| `SELF_HOSTED_DB_HOST`               | Host of the database ports, for the pooler tests                                                                                                                  | The host of the base URL                                                   |
| `SELF_HOSTED_DOCKER`                | `0` turns the Docker tier off. `1` requires it: the run fails at the start when Docker or the stack's containers are missing. The static tests read it too        | detected                                                                   |
| `SELF_HOSTED_DISRUPTIVE`            | `1` enables tests that restart a container or end a service                                                                                                       | off                                                                        |
| `SELF_HOSTED_SLOW`                  | `1` enables cases that take longer than about 30 seconds                                                                                                          | off                                                                        |
| `SELF_HOSTED_DISPOSABLE`            | `1` confirms that the stack can be changed and thrown away. Without it, the smoke and upgrade tests stop at the start. The static tests don't read it             | unset: the run stops                                                       |
| `SELF_HOSTED_EXPECT_CONFIG`         | The config that a stack that was just started should have, such as `logs` or `kong-rustfs`. The CI smoke jobs set it. See below the table                         | unset: neither check                                                       |
| `SELF_HOSTED_STATE_DIR`             | Upgrade tests. The directory that keeps what `upgrade/seed` wrote until `upgrade/cleanup`                                                                         | unset: the upgrade tests are skipped                                       |
| `SELF_HOSTED_REALTIME_SOAK_MINUTES` | After the Postgres Changes check, keep writing a row a second for this many minutes, and fail when one doesn't arrive                                             | unset: no soak                                                             |
| `SELF_HOSTED_<NAME>_TAG`            | Static tests. Check a config with another tag of its image, for example before a bump. `<NAME>` is `ENVOY`, `KONG`, `NGINX`, `CADDY` or `VECTOR`                  | the tag in the compose file                                                |

`SELF_HOSTED_EXPECT_CONFIG` is `default`, or the names of the stack's override files in the order of `COMPOSE_FILE`, joined with `-`. It does two things:

- The run stops at the start when `COMPOSE_FILE` selects another config, so a job for the `logs` config can't pass on a stack that doesn't have it.
- The health group fails when a container has restarted already. On a stack that was just started, that is a service that ended during the start. Leave the variable unset for a stack that has been running: a restart there can be an old one.

The smoke and upgrade tests need four things from the stack's `.env`:

- **`COMPOSE_FILE` lists the files the stack was started with.** `sh run.sh config add <name>` maintains that list. The suite derives the running config from it: the services, the gateway, the pooler and the Storage backend. With the Docker tier on, the run stops when the containers don't match the list, for example after `docker compose -f ...`. A `COMPOSE_FILE` in the environment wins over the one in `.env`, as it does for Docker Compose.
- **Both key sets**: `SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY` (from `utils/add-new-auth-keys.sh`), and the legacy `ANON_KEY` and `SERVICE_ROLE_KEY`.
- **The dashboard credentials**: `DASHBOARD_USERNAME` and `DASHBOARD_PASSWORD`.
- **What an S3 client needs**: `S3_PROTOCOL_ACCESS_KEY_ID`, `S3_PROTOCOL_ACCESS_KEY_SECRET` and `REGION`.

## Tiers and flags

- **Black-box.** Needs the base URL and the stack's `.env`. Works against a remote stack when you have a copy of its `.env`.
- **Docker tier.** Needs Docker on this host, with the stack's containers and directory: container state, logs, SQL in the database container, throwaway Edge Functions. On when they are found.
- **Disruptive.** Restarts a container or ends the process of a service. Off unless `SELF_HOSTED_DISRUPTIVE=1`.
- **Slow.** Off unless `SELF_HOSTED_SLOW=1`.

A test that cannot run is skipped, never failed, and the reason is part of its reported name:

```text
↓ every service of the config is up and healthy [skipped: needs the Docker tier: SELF_HOSTED_DOCKER=0]
```

## Layout

```text
helpers/    shared code
smoke/      tests against a running stack, one file or directory per area
static/     tests of the files in docker/, without a stack
upgrade/    seed, verify and cleanup, with an update of the stack in between
scripts/    setup-proxy.sh and test-upgrade.sh
fixtures/   source images for the image transformation cases
```

## Rules

### What a test is for

A test catches a regression in what `docker/` decides: its configuration, how the services work together, the defaults, the scripts, the update of an existing install, and the image versions it pins.

It does not test a service for its own sake. Auth, Storage, Realtime and the others have their own tests upstream. A bug of a service gets a case here after it broke a self-hosted stack, for example with a new image version, and then one case, not a matrix.

### Keys

Use `publishableClient()` for ordinary requests. Reserve `secretClient()` for administrative operations and tests that explicitly check privileged access. Keep privileged keys out of URLs. The legacy JWT keys are for compatibility cases, which say `legacy` in their name, and are sent as `apikey` plus `Authorization: Bearer`.

### Gateway checks are rows in a table

What the gateway does with a request is data: a route, who the request is from, and the status that has to come back. One test is registered per row. [`smoke/gateway/routes.test.ts`](smoke/gateway/routes.test.ts) is a short example.

- A new check is a new row, not a new test.
- Where the gateway and a service can answer with the same status, match the gateway's own answer by its body: `REFUSED`, `NOT_FOR_THIS_KEY` and `BLOCKED`. A row then fails when the service behind the route starts to give the answer.
- A difference between Envoy and Kong, or behind Caddy or nginx, is a value in the row with its reason: `{ envoy: 403, kong: 405, proxy: 403, why: '...' }`. Test bodies have no `if` on the gateway.
- A failed row shows the method, the path, the credential's name and the two statuses, never a header or a body.

### Clients

When a status code or a header is the contract (routing, auth, CORS), use `gatewayFetch()`: one request, no redirect, no retry. When a feature is the contract (upload a file, receive a change, run a query), use the client an app would use, starting with `@supabase/supabase-js`.

### Leave the stack as you found it

- Name everything a test creates with `uniqueName()` or `uniqueSqlName()`, or take it from a helper that does (`createBucket()`, `createTestUser()`, `createFunction()`). The names start with `sh-test`.
- Register the removal with `onCleanup()` right after the object exists, before the first assertion. Removals run when the file ends, also after a failure. An interrupted run (Ctrl-C) removes only throwaway functions.
- Close a connection that removals need with `onCleanup()` too, not in `afterAll`: a file's hooks run before its removals.
- Don't change a setting or data that the test didn't create.
- A test that restarts a container or interrupts a service needs `need.disruptive()`, goes last in its file, and waits until the service answers again before it returns.
- With the Docker tier, every file fails when Docker restarted a container while it ran: a process that ended and came back answers again, and only the restart count tells. A test that causes a restart on purpose announces it with `expectRestart()`.
- The Postgres Changes group adds a table to the `supabase_realtime` publication and removes it, and Realtime then subscribes every Postgres Changes client again. Use a disposable stack even when disruptive checks are off.

### No secrets in the output

CI logs are public. A test never prints a key, a token, a password or a signed URL, also not in a failure message.

- Assert on a status, a length or a boolean, not on a value that holds a secret: `expect(token).toBe(otherToken)` prints both when it fails.
- Compare the content of a file by its size and `sha256()`.
- Don't assert on a list of what is in the stack, such as all bucket names, or on log lines: on a real stack they hold other people's data. Look for your own name and assert on the boolean.
- Text built from a response body, a command or an error goes through `redact()`. `addSecret()` registers a value created at run time.
- Test data uses made-up values.

### Requirements, not branches

A test states what it needs with `testWhen()` or `describeWhen()`, and is skipped with that reason when the stack doesn't have it. There is no `if (config...)` around tests and no per-config test list in CI.

```ts
describeWhen(need.service('analytics'))('logs', () => {
  testWhen(need.docker(), need.disruptive())('...', async () => {})
})
```

The body of a skipped `describeWhen()` still runs when Vitest collects the file. Keep lookups that can throw in a config the group skips in inside tests and hooks.

The same holds inside a test. A check that only some configs can make is a test of its own, not an `if` in another one, so that it shows as skipped where it can't run. When several tests look at the result of the same steps, the steps run once in `beforeAll` and each test checks one part of what they saw, as in [`smoke/storage/deletes.test.ts`](smoke/storage/deletes.test.ts). A test then also passes when it runs alone.

### One file at a time, no retries

- All files share one stack and run one after another: `smoke/health.test.ts` first, then by path. Don't use `test.concurrent`.
- Wait for a condition, not for a duration: `waitFor()`, `waitForGateway()`.
- Tests are not retried: a test that passes on a second attempt has still shown a problem. The one exception is marked with its ticket in `helpers/hello.ts`.
- State what makes a new test fail, and try it: run it against a stack where the behavior is broken (an older image, a stopped service, a changed setting).

### Static tests

A check belongs in `static/` when the files of `docker/` are enough to decide it.

- Never read the `.env` of the directory: on a server it holds the secrets of a real install. Variables come from `.env.example` or are made up. So import only helpers that need no stack, not `env.ts` or what builds on it.
- Write nothing into `docker/`. Work on a copy in a directory from `scratchDir()`.
- The tests of `update.sh` run the real script against a git repository in a scratch directory, never against the network.

## When `docker/` changes

Whoever changes the stack updates the tests in the same pull request:

- **A gateway route, a key rule or a default:** the affected rows in `smoke/gateway/`.
- **A service added to or removed from a compose file:** the table in `helpers/config.ts`. The health group fails until it matches.
- **A new override file:** the static tests find it by themselves. Add a row to `COMBINED` in `static/compose.test.ts` when a combination of overrides is documented or run somewhere.
- **A variable in `.env.example` that no compose file reads:** an entry in `NOT_READ` in `static/env-example.test.ts`, with what reads it.
- **A happy path of a service:** [`docker/tests/test-self-hosted.sh`](../../docker/tests/test-self-hosted.sh), the check that users run on their own server. It is not part of the suite, and CI runs it in every config. New coverage goes into the suite, not into the script. The script must not subscribe to Postgres Changes, or the Realtime group waits up to a minute after it.

## Add a test

1. Check that it belongs here: [What a test is for](#what-a-test-is-for).
2. Find the file it belongs to. A new row in an existing table is better than a new test, and a new test is better than a new file.
3. State its requirements with `testWhen()` or `describeWhen()`.
4. Create only prefixed objects, and register their removal.
5. Check that it fails for the right reason on a stack where the behavior is broken.
6. Run `pnpm test:self-hosted:smoke` against the `default` config and against every config the test has a requirement for. For a static test, run `pnpm test:self-hosted:static`.
7. Check the package: `pnpm --filter self-hosted-tests run typecheck`, `pnpm --filter self-hosted-tests run lint` and `pnpm exec oxfmt --check tests/self-hosted`.
