# Self-hosted Supabase tests

A Vitest suite that checks a running self-hosted Supabase stack (the Docker Compose setup in [`docker/`](../../docker)) from the outside: through its API gateway, with the same clients an app uses, and, where it helps, through Docker on the same host.

The suite never starts, stops or reconfigures a stack. You start one, then point the suite at it. That keeps the same tests usable against a CI stack, a stack on your machine, or a remote server.

The package has a second, smaller group: the static tests check the files of `docker/` themselves, such as the compose files, `.env.example` and the config of the gateways, and need no stack. See "Static tests: files, not a stack".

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

The upgrade tests write data before an update of a stack and read it after. They have a command of their own: see "Upgrade tests: seed, verify, clean up".

To test a stack that lives in another directory, set `SELF_HOSTED_DIR`:

```sh
SELF_HOSTED_DIR=/srv/supabase/docker pnpm test:self-hosted
```

The static tests need no stack. They need Docker, and the tools that the scripts in `docker/` use: `sh`, `git` (2.32 or newer), `jq`, `tar` and `openssl`.

```sh
pnpm test:self-hosted:static                    # all of them
pnpm test:self-hosted:static static/validators  # one file
```

## Behind Caddy or nginx

The suite runs through the reverse-proxy overrides too, over HTTPS. Both need ports 80 and 443 on the host. For a test stack, one script puts a proxy in front of it with a certificate from a CA of the proxy's own, for `https://localhost`, and copies the CA out:

```sh
sh e2e/self-hosted/scripts/setup-proxy.sh caddy   # or nginx
export NODE_EXTRA_CA_CERTS=...                    # the line the script prints
pnpm test:self-hosted
(cd docker && CURL_CA_BUNDLE="$NODE_EXTRA_CA_CERTS" sh tests/test-self-hosted.sh)
```

The stack needs a `.env` with keys, and may be running or not. The script sets `PROXY_DOMAIN`, `SUPABASE_PUBLIC_URL` and `API_EXTERNAL_URL` in that `.env`, adds the override to `COMPOSE_FILE` and starts the stack, so don't run it on a stack with real users. It stops when `PROXY_DOMAIN` names a domain or `SUPABASE_PUBLIC_URL` is not a localhost URL. A proxy that the stack already has is replaced. To take the proxy out again, remove its files from `COMPOSE_FILE` and restore the three variables. In a GitHub Actions job it also exports `NODE_EXTRA_CA_CERTS` to the later steps. For nginx it adds [`docker/tests/docker-compose.nginx.test.yml`](../../docker/tests/docker-compose.nginx.test.yml), which switches the image to its local CA.

`NODE_EXTRA_CA_CERTS` has to be set before Vitest starts, because Node reads it only at start-up.

## Configuration

Everything the suite knows about the stack comes from the stack's `.env` and from these variables:

| Variable                                                                                                                    | Meaning                                                                                                                                                                                                                                                                  | Default                                   |
| --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| `SELF_HOSTED_DIR`                                                                                                           | The stack's `docker/` directory. Its `.env` is the source of keys, ports and `COMPOSE_FILE`. For the static tests: the `docker/` directory whose files are checked, and its `.env` is never read. A relative path is resolved against the directory you run `pnpm` from. | `docker/` of this checkout                |
| `SELF_HOSTED_BASE_URL`                                                                                                      | Base URL of the stack. With an address other than the stack's `SUPABASE_PUBLIC_URL`, the tests that use the S3 protocol are skipped: Storage accepts a signed request only for the host of that URL                                                                      | `SUPABASE_PUBLIC_URL`, or the proxy's URL |
| `SELF_HOSTED_DB_HOST`                                                                                                       | Host of the database ports, for the pooler tests                                                                                                                                                                                                                         | The host of the base URL                  |
| `SELF_HOSTED_DOCKER`                                                                                                        | `0` turns the Docker tier off. `1` requires it: the run fails at the start when Docker or the stack's containers are missing. For the static tests: `0` skips the cases that need Docker, `1` fails the run when Docker is missing.                                      | detected                                  |
| `SELF_HOSTED_DISRUPTIVE`                                                                                                    | `1` enables tests that restart a container or end a service                                                                                                                                                                                                              | off                                       |
| `SELF_HOSTED_SLOW`                                                                                                          | `1` enables slow cases (over about 30 seconds)                                                                                                                                                                                                                           | off                                       |
| `SELF_HOSTED_RESULTS_DIR`                                                                                                   | A directory for result files. The image transformation group writes `render.tsv` into it: see "Results of a run". A relative path is resolved against the directory you run `pnpm` from.                                                                                 | unset: nothing is written                 |
| `SELF_HOSTED_STATE_DIR`                                                                                                     | Upgrade tests only. The directory that keeps what `upgrade/seed` wrote until `upgrade/cleanup`                                                                                                                                                                           | unset: the upgrade tests are skipped      |
| `SELF_HOSTED_REALTIME_SOAK_MINUTES`                                                                                         | Runs the Realtime soak for this many minutes after the Postgres Changes check: see "The Realtime soak". Never set in CI                                                                                                                                                  | unset: the soak is skipped                |
| `SELF_HOSTED_ENVOY_TAG`, `SELF_HOSTED_KONG_TAG`, `SELF_HOSTED_NGINX_TAG`, `SELF_HOSTED_CADDY_TAG`, `SELF_HOSTED_VECTOR_TAG` | Static tests only. The tag of the image that checks the config, in place of the one a compose file pins: see "Config validators"                                                                                                                                         | the tag in the compose file               |

When `COMPOSE_FILE` lists the Caddy or nginx override, the default base URL is `https://<PROXY_DOMAIN>` instead: the gateway has no port on the host there. `SUPABASE_PUBLIC_URL` has to be that same URL, or the S3 tests are skipped and the upload URL of a resumable upload doesn't match.

Three things must be true about the stack's `.env`, for the smoke tests:

- **`COMPOSE_FILE` lists the files the stack was started with.** The suite derives the running config from it: which services exist, which gateway, which pooler, which Storage backend. `sh run.sh config add <name>` maintains that list. With the Docker tier on, the suite compares the list with the stack's containers before the first test and stops when they differ, for example when the stack was started with `docker compose -f ...` flags that `.env` doesn't know about. Without the Docker tier nothing can check this. As for `docker compose` itself, a `COMPOSE_FILE` in your shell's environment wins over the one in `.env`.
- **It has both key sets**: `SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY` (from `utils/add-new-auth-keys.sh`), and the legacy `ANON_KEY` and `SERVICE_ROLE_KEY`.
- **It has what an S3 client needs** to sign a request for Storage: `S3_PROTOCOL_ACCESS_KEY_ID`, `S3_PROTOCOL_ACCESS_KEY_SECRET` and `REGION`, as in `.env.example`.

At the start of a run the suite prints the stack it found: base URL, directory, compose files, the derived config and whether the Docker tier is on. When the stack can't be tested (no `.env`, a missing key, nothing answers at the base URL, containers that don't match `COMPOSE_FILE`), the run stops there with one message that says what to fix.

## Tiers and flags

- **Black-box.** Needs the base URL and the stack's `.env`. Works against a remote stack when you have a copy of its `.env`.
- **Docker tier.** Needs Docker on this host and the stack's containers and directory on it: container state, logs, `psql` in the database container, a throwaway Edge Function in `volumes/functions`. On by default when they are found.
- **Disruptive.** Restarts a container or ends the process of a service, so the service is away for a moment. A throwaway function that fails on purpose is not disruptive: it ends its own worker and nothing else. Off unless `SELF_HOSTED_DISRUPTIVE=1`. Never set it for a stack that serves real users.
- **Slow.** Takes longer than about 30 seconds. Off unless `SELF_HOSTED_SLOW=1`.

A test that cannot run is skipped, never failed, and the reason is part of its reported name:

```text
↓ every service of the config is up and healthy [skipped: needs the Docker tier: SELF_HOSTED_DOCKER=0]
```

## Layout

```text
helpers/         shared code: every test file builds on these
smoke/           tests against a live stack (the `smoke` Vitest project)
smoke/gateway/   what the API gateway lets through, as tables
smoke/storage/   Storage: the REST API, resumable uploads, the S3 protocol, deletes, image transformations
smoke/realtime/  Realtime over the WebSocket: Postgres Changes, private channels
upgrade/         data written before an update and read after it (the `upgrade` Vitest project)
scripts/         setup-proxy.sh: put Caddy or nginx in front of a test stack;
                 test-upgrade.sh: update the previous release and check the result
fixtures/        image files for the image transformation cases, and the script that makes them
static/          tests of the files in docker/, without a stack (the `static` Vitest project)
```

| Helper                                 | What it gives you                                                                                                                                                                                                                                                                                                                                                                                                               |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `helpers/env.ts`                       | The stack's `.env`, read as written (no variable expansion): `baseUrl`, `keys`, `dashboard`, `ports`, `s3Protocol`, `stackVar()`, `proxy()`. Also `flags`, and `redact()` to mask secrets in text. Loading it reads the `.env`, so a static test must not import it, or a helper that does                                                                                                                                      |
| `helpers/clients.ts`                   | supabase-js clients (`publishableClient()`, `secretClient()`, `legacyClients`), `gatewayFetch()` for raw requests, `upgradeStatus()` for a WebSocket upgrade, header helpers for keys and dashboard basic auth                                                                                                                                                                                                                  |
| `helpers/config.ts`                    | The table that maps override files to services, and the `config` derived from it. Update it when a compose file adds or removes a service                                                                                                                                                                                                                                                                                       |
| `helpers/services.ts`                  | `config` (services, gateway, pooler, Storage backend) and the `need.*` requirements of the smoke tests. It passes on `testWhen()` and `describeWhen()`                                                                                                                                                                                                                                                                          |
| `helpers/docker.ts`                    | Docker tier: `compose()`, `composeOrThrow()`, `stackContainers()`, `declaredServices()`, `containerRestarts()`, `psql()`                                                                                                                                                                                                                                                                                                        |
| `helpers/db.ts`                        | postgres.js through the pooler, without Docker: `connect()`, `poolerPorts()`, `poolerUser()`, `canConnect()`, `dbError()`                                                                                                                                                                                                                                                                                                       |
| `helpers/ready.ts`                     | `waitForGateway()` after a restart or recreate, `waitFor()` for anything that settles a moment later, `sleep()`                                                                                                                                                                                                                                                                                                                 |
| `helpers/names.ts`                     | `uniqueName()`, `uniqueSqlName()` and the cleanup registry `onCleanup()`                                                                                                                                                                                                                                                                                                                                                        |
| `helpers/functions.ts`                 | Docker tier: `createFunction()` writes a throwaway Edge Function into the stack's `volumes/functions` and registers its removal, `waitForFunction()` waits until it answers. Also `routerVerifiesJwt()`, and `answeredBy()`: the gateway, the functions router or the function                                                                                                                                                  |
| `helpers/credentials.ts`               | The named credentials a request can carry (`'publishable'`, `'secret + user'`, `'not a key'`, the legacy keys, HS256 tokens), and `credentialHeaders()`                                                                                                                                                                                                                                                                         |
| `helpers/tables.ts`                    | Table rows for gateway checks: the `Row` type, `routeRows()`, `testRows()`, `check()`, `send()`, the gateway's own answers `REFUSED`, `NOT_FOR_THIS_KEY` and `BLOCKED`, and `PerGateway` values with `forGateway()`                                                                                                                                                                                                             |
| `helpers/hello.ts`                     | `testHello()`: cases for the `hello` function that ships with the stack, by who answers the request. `WORKER_RETIREMENT` and `ANSWER_TIMEOUT_MS`: the one marked retry                                                                                                                                                                                                                                                          |
| `helpers/users.ts`                     | `createTestUser()`, `signIn()`, `signedInClient()` for a supabase-js client that acts as a user, `sessionToken()` for one signed-in user per test file, `testEmail()`, `removeUserOnCleanup()`                                                                                                                                                                                                                                  |
| `helpers/jwt.ts`                       | `mintHs256()` for legacy HS256 tokens, `jwtAlgorithm()`                                                                                                                                                                                                                                                                                                                                                                         |
| `helpers/storage.ts`                   | `createBucket()` for a throwaway bucket with its removal, `download()`, `refusal()` for the status Storage refused a call with. `s3Client()` and `s3Outcome()` for the S3 protocol. `tusCreate()`, `tusPatch()`, `tusHead()` and `tusUpload()` for resumable uploads. `randomPayload()`, `textBytes()`, `sha256()`, `grayPng()` for test files                                                                                  |
| `helpers/storage-dataset.ts`           | A set of Storage data that is written once and read back later: `seedStorage()`, `STORAGE_CHECKS` with `testStorageChecks()`, `removeStorage()`. See "Data that outlives a run"                                                                                                                                                                                                                                                 |
| `helpers/images.ts`                    | `imageInfo()` reads the format, the size and the color model of an image from its header, `dimensions()` gives the size as text, `IMAGE_TYPES` the media type of each format                                                                                                                                                                                                                                                    |
| `helpers/results.ts`                   | `writeResults()` writes what a group saw as a table into `SELF_HOSTED_RESULTS_DIR`. See "Results of a run"                                                                                                                                                                                                                                                                                                                      |
| `helpers/upgrade-state.ts`             | Upgrade tests only: creates, loads and removes the saved state in `SELF_HOSTED_STATE_DIR`                                                                                                                                                                                                                                                                                                                                       |
| `helpers/realtime.ts`                  | `join()` subscribes a channel and returns the first status it reports, with what the server said when it refused. `disconnectOnCleanup()` closes a client's channels and socket when the file ends                                                                                                                                                                                                                              |
| `helpers/global-setup.ts`              | Smoke tests only. Runs once per run: checks that the base URL answers, detects the Docker tier. Read-only                                                                                                                                                                                                                                                                                                                       |
| `helpers/setup.ts`                     | Smoke tests only. Runs in every test file: executes the cleanup registry when the file ends                                                                                                                                                                                                                                                                                                                                     |
| `helpers/when.ts`                      | `testWhen()` and `describeWhen()`: a test or a group that is skipped, with the reason in its name, when a requirement is not met. No stack needed                                                                                                                                                                                                                                                                               |
| `helpers/dirs.ts`, `helpers/dotenv.ts` | `stackDir` from `SELF_HOSTED_DIR`, and `parseDotenv()`. No stack needed: `env.ts` builds on them                                                                                                                                                                                                                                                                                                                                |
| `helpers/command.ts`                   | `runCommand()` runs a command without a shell and resolves for every outcome. `docker.ts` and `static.ts` build on it                                                                                                                                                                                                                                                                                                           |
| `helpers/static.ts`                    | For the static tests: `dockerDir`, `overrideFiles()`, `compose()` over a list of files with the variables of `.env.example`, `unsetVariables()`, `command()` with a small fixed environment (`commandEnv()`), the `staticNeed.*` requirements, `scratchDir()`, `standIn()` and `commandPath()` for a stand-in of a command, and `pullImage()` and `runContainer()` for a container without a network                            |
| `helpers/update-fixture.ts`            | For the tests of `update.sh`: `createUpstream()` builds a scratch git repository from a list of releases, `layDown()` a deployment from one of them, with `update()` to run the script in it. `standardUpstream()` and `standardDeployment()` are the two releases and the configured deployment that most cases use. `scenarios()` starts the scenarios of a file together. `treeState()` tells whether a run changed any file |

## Groups

| Group                      | File                                        | Covers                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Health                     | `smoke/health.test.ts`                      | The gateway serves every upstream, Studio's basic auth, every service of the config is healthy                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Edge Functions             | `smoke/functions.test.ts`                   | The `hello` function with supabase-js, the router's error codes with their status, body and CORS headers, the metrics path, and that the runtime did not restart. One slow case (the idle timeout), one disruptive (the runtime exits)                                                                                                                                                                                                                                                                                     |
| Gateway: `sb_` keys        | `smoke/gateway/keys.test.ts`                | Route by credential for the `sb_` keys, a signed-in user next to them, and requests without a usable key: REST, Auth, the Auth admin API, Storage, S3, GraphQL, Realtime, the `hello` function, the Realtime WebSocket upgrade                                                                                                                                                                                                                                                                                             |
| Gateway: legacy keys       | `smoke/gateway/legacy-keys.test.ts`         | The same routes with the legacy JWT keys, and HS256 tokens                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Gateway: roles             | `smoke/gateway/roles.test.ts`               | Auth signs sessions with the asymmetric key, the format of `JWT_KEYS`, and the database role PostgREST runs a request as, per credential, for `sb_` keys and for legacy keys                                                                                                                                                                                                                                                                                                                                               |
| Gateway: discovery         | `smoke/gateway/discovery.test.ts`           | What needs no key: JWKS, OIDC and OAuth discovery, the OAuth server's endpoints. The consent endpoints need one                                                                                                                                                                                                                                                                                                                                                                                                            |
| Gateway: routes            | `smoke/gateway/routes.test.ts`              | pg-meta is for admin keys, MCP and Realtime's management API are blocked                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Gateway: CSRF              | `smoke/gateway/studio-cross-origin.test.ts` | Studio refuses a state-changing request that a browser sent from another origin, and lets through its own pages, links into it and clients that are not browsers                                                                                                                                                                                                                                                                                                                                                           |
| Gateway: CORS              | `smoke/gateway/cors.test.ts`                | Edge Functions answer CORS themselves, REST gets the gateway's CORS, Studio's routes have none                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Gateway: sandbox           | `smoke/gateway/sandbox.test.ts`             | The sandbox Content-Security-Policy on Storage, Edge Functions and REST responses, with content types kept. Studio keeps its own policy                                                                                                                                                                                                                                                                                                                                                                                    |
| Gateway: features          | `smoke/gateway/features.test.ts`            | With supabase-js: the life of an Auth user, public signup when the stack allows it, a PostgREST query under RLS. GraphQL answers in one of its two healthy forms                                                                                                                                                                                                                                                                                                                                                           |
| Logs                       | `smoke/logs.test.ts`                        | Needs the `analytics` service. Studio's log queries for every table Vector ships to, the arrival of gateway, Auth and Edge Functions logs, requests for analytics end at the dashboard's sign-in, Logflare's health, no batch dropped by Vector                                                                                                                                                                                                                                                                            |
| Pooler                     | `smoke/pooler.test.ts`                      | Supavisor or PgBouncer with postgres.js, on each published port: login and a transaction, pipelined queries, a 4 MB parameter, a wrong password. PgBouncer ignores `search_path` at connect. A closed port skips, except with the Docker tier, where it fails                                                                                                                                                                                                                                                              |
| Reverse proxy              | `smoke/proxy.test.ts`                       | Needs the Caddy or nginx override. A TLS 1.3 handshake with a trusted certificate and HTTP/2, the redirect from port 80, the dashboard password at the proxy, and an API request and a Realtime WebSocket through to the gateway                                                                                                                                                                                                                                                                                           |
| Storage: deletes           | `smoke/storage/deletes.test.ts`             | A bulk delete, emptying a bucket and deleting it leave nothing in the API and no row in the database. On the file backend, no file is left on the disk of Storage                                                                                                                                                                                                                                                                                                                                                          |
| Storage: REST              | `smoke/storage/rest.test.ts`                | With supabase-js: a bucket's life, a 7 MiB upload in one request, a signed URL. Then the dataset: files sent as a body, a form, a resumable upload and through S3 read back unchanged, names with spaces, a replaced file, a resized image, listings, a bucket's size limit and type list, and policies that give one of two users a folder                                                                                                                                                                                |
| Storage: S3                | `smoke/storage/s3.test.ts`                  | With an S3 SDK and the access key from `.env`: buckets, objects, a copy, a 7 MiB object, a multipart upload, a range request, a presigned URL. Wrong credentials are refused. A write to tags or access control lists returns 501 and leaves the object as it is                                                                                                                                                                                                                                                           |
| Storage: resumable         | `smoke/storage/tus.test.ts`                 | A 7 MiB upload in two chunks with the tus protocol: the offsets after each chunk, a chunk at the wrong offset, and the checksum of the download                                                                                                                                                                                                                                                                                                                                                                            |
| Storage: images            | `smoke/storage/render.test.ts`              | Needs the `imgproxy` service. Storage's render routes as a table of cases: every source format for a browser and for a client that names no format (the WebP answers need `IMGPROXY_AUTO_WEBP` on), each option of a transformation, one dimension in every resize mode, the routes for public buckets, signed-in clients and signed URLs, what Storage refuses, and a client that asks whether its copy is still good. A case is judged by the status, the media type, and the format and size in the header of the image |
| Realtime: changes          | `smoke/realtime/changes.test.ts`            | Needs the Docker tier. With supabase-js and the publishable key: inserts, an update and a delete of a throwaway table arrive on a subscription, and a filter limits what a second one gets. An optional soak: see "The Realtime soak"                                                                                                                                                                                                                                                                                      |
| Realtime: private channels | `smoke/realtime/private.test.ts`            | Needs the Docker tier. With policies on `realtime.messages` for one topic and users signed in through Auth: who may join, a broadcast with its acknowledgment, presence, a broadcast sent from the database, and a persisted broadcast that is stored and replayed to a client that joins later                                                                                                                                                                                                                            |

### Static tests

They run with `pnpm test:self-hosted:static`, in about 30 seconds, and never talk to a stack.

| File                               | Covers                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `static/compose.test.ts`           | `docker compose config` accepts the base file alone, with each override file in `docker/`, and with the combinations in use, and finds every variable it needs in `.env.example`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `static/env-example.test.ts`       | Every variable that a compose file reads without a default is in `.env.example`, and every variable of `.env.example` is read by a compose file or is a listed exception. Reads text only, no Docker                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `static/upgrades-manifest.test.ts` | `upgrades.json` is a JSON object whose keys are releases (`X.Y.Z`) or `_schema`, every release has only the fields that `update.sh` reads, with their types, and every `gate` is a script in `docker/`. Reads the file only, no Docker                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `static/scripts.test.ts`           | The two key generators, on a copy of `.env.example` in a scratch directory: the legacy keys verify against `JWT_SECRET`, the `sb_` keys have their prefixes, `JWT_KEYS` and `JWT_JWKS` have the form the services read, the asymmetric keys verify against `JWT_JWKS`, and Docker Compose accepts the result                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `static/update/*.test.ts`          | `update.sh`, run in a scratch deployment against a scratch git repository. `apply`: a merge with and without a conflict, what is never touched, the backup, `--dry-run`. `conflicts`: a run is refused while markers remain, the command that records a resolved update, a file that git cannot merge, lines that only look like markers. `refs`: the default target, `--from`, the report without a stamp, and what the stamp records for a tag, a branch and a repository without a release. `manifest`: a manifest that is not an object. `self-update`: the running script is never written. `env-format`: the forms of an assignment in `.env` that stop an update. `snapshots`: a fetch that fails at any step stops the update |
| `static/reset.test.ts`             | `reset.sh -y` with a stand-in for `docker`: with a `.env`, Compose reads the files of the stack from it, so the volumes of override files are removed too. The fixed list of files is used when that fails and when there is no `.env`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `static/validators.test.ts`        | Envoy, Kong, nginx, Caddy and Vector each accept the config the stack mounts, at the tag the compose file pins. Envoy and Kong also as rendered for a `.env` without `sb_` keys                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

## Rules

### Keys: `sb_` first

Tests use `SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY`. That is what `keys.publishable`, `keys.secret`, `publishableClient()` and `secretClient()` give you. An `sb_` key is sent in the `apikey` header only (`apiKeyHeaders()`).

The legacy JWT keys (`keys.legacy`, `legacyClients`, `legacyKeyHeaders()`) are for compatibility cases, which say so in their name. A legacy key is sent as `apikey` plus `Authorization: Bearer`.

### Gateway checks: rows in a table

What the gateway does with a request is checked row by row: a route, who the request is from, and the status that has to come back. The rows are data at the top of the files in `smoke/gateway/`, and one test is registered per row.

```ts
const ROWS: Row[] = [
  ...routeRows(
    { route: 'Realtime ping', service: 'realtime', path: '/realtime/v1/api/ping' },
    { publishable: 200, secret: 200, none: REFUSED }
  ),
]

describe('sb_ keys', () => {
  testRows(ROWS)
})
```

- **A new check is a new row**, not a new test. `routeRows()` takes a route and one expectation per credential, and names each row after the route, the credential and the status: `Realtime ping, publishable -> 200`.
- **Credentials have names.** `helpers/credentials.ts` lists what a request can carry: `'publishable'`, `'secret'`, `'publishable + user'` (a signed-in user of an app), `'none'`, `'unknown sb_ key'`, `'not a key'`, `'dashboard'` (the basic auth of Studio's routes), the legacy keys and HS256 tokens minted by the test. Add a credential there when a row needs a new one.
- **An expectation is a status, or a status with `bodyMatches`** when two parties can answer with the same status. A 401 or a 403 can be the gateway's or the service's: use `REFUSED` (no key the gateway knows), `NOT_FOR_THIS_KEY` (the route is not for this key) and `BLOCKED` (the route is closed to everyone) for the gateway's own answers, so a row fails when the service behind it starts to give the answer.
- **A difference between the gateways is a value in the row**, with the reason: `{ envoy: 401, kong: 200, why: '...' }`. `forGateway()` picks the one for the running gateway. Test bodies have no `if` on the gateway.
- **A row names the service it needs** and is skipped, with the reason, in a config without it.
- **A difference behind Caddy or nginx is a `proxy` value in the same place**: `{ envoy: 403, kong: 405, proxy: 403, why: '...' }`. It wins over the gateway's value when a proxy override is active. A proxy forwards only some paths to the gateway and sends the rest to Studio, behind the dashboard password. For a route that is not forwarded, wrap the expectations in `notForwardedByProxy()`: behind a proxy each one becomes the proxy's 401.
- **Legacy keys have their own tables**, and every legacy credential has `legacy` in its name: the route table in `legacy-keys.test.ts`, and a group of their own in `roles.test.ts`. A legacy key is sent in `apikey` and in `Authorization`. With `apikey` alone the role of the request depends on the gateway, so an `apikey only` row is for routes where the answer doesn't depend on the role.
- **Tokens:** HS256 tokens are minted with `mintHs256()`. A token signed with the asymmetric key always comes from Auth, by signing in: `sessionToken()`.
- A failed row shows the method, the path, the credential's name and the two statuses, never a header or a body.

### Clients: `fetch` for the gateway, SDKs for features

- When the status code or a header is the contract (routing, auth, CORS, error mapping), use `gatewayFetch()`. It sends one request, follows no redirect, retries nothing and returns status, headers and body.
- When a feature is the contract (upload a file, receive a change, run a query), use the client an app would use, starting with `@supabase/supabase-js`.

### Safety: leave the stack as you found it

- Every object a test creates has a name from `uniqueName()` or `uniqueSqlName()`. Both start with `sh-test`. A throwaway user comes from `createTestUser()`, or has an address from `testEmail()` and a removal from `removeUserOnCleanup()`.
- Register the removal with `onCleanup()` right after the object exists, before the first assertion. Removals run when the file ends, newest first, also after a failure. A removal that throws, takes longer than 15 seconds or resolves with an `error` (the way supabase-js reports one) fails the file.
- Close a connection that removals need with `onCleanup()` too, registered before them, not in an `afterAll` hook: the hooks of a file run before its removals.
- A throwaway bucket comes from `createBucket()`, which names it and registers its removal with everything in it. For a bucket that a test creates by other means, call `removeBucketOnCleanup()` first.
- A throwaway Edge Function comes from `createFunction()`, which names it and registers its removal. Its directory is also removed when the run is interrupted (Ctrl-C), which skips every other removal. Wait until it answers before you assert on it, for example with `waitForFunction()`: the first request starts its worker. A function that fails on purpose can't be waited for: send one request and assert on its answer.
- Don't change a setting or data that the test didn't create.
- Anything that restarts a container or interrupts a service needs `need.disruptive()`. Put it last in its file, and let it wait before it returns: with `waitForGateway()`, and then for an answer of the service itself, because the files that follow use it.

### Output: no secrets

CI logs are public. Tests never print a key, token, password or signed URL, also not in a failure message:

- Assert on a status, a length or a boolean, not on a value that contains a secret. `expect(token).toBe(otherToken)` prints both on failure. A signed URL is a secret too: register it with `addSecret()` and compare it as a boolean.
- Compare the content of a file by its size and its `sha256()`: a failed comparison of bytes prints them. A short made-up text can be compared as text.
- Don't put a list of what is in the stack into an assertion, such as the names of all buckets: on a real stack it holds the names of other people's data. Look for your own name in it and assert on the boolean.
- Text built from a response body, a command line or an error goes through `redact()` first. `addSecret()` registers a value created at run time.
- Don't put log lines of the stack into an assertion or a message: a logged request can carry a token in its query string. Compare a status, a count, or fields you selected by name.
- Test data uses made-up values.

### Data that outlives a run: a seed and a list of checks

Some data has to be written at one time and read back at another: before and after an update of the stack, by two processes. A group with such data keeps it in a helper with three parts, as `helpers/storage-dataset.ts` does:

- **A seed** (`seedStorage()`) writes the data and returns a state: names, ids, sizes and checksums. The state is plain data, so it can be saved as JSON and loaded by another process. It can hold a signed URL and the made-up passwords of throwaway users, so keep a saved state out of logs.
- **A list of checks** (`STORAGE_CHECKS`), each with a name and a function that takes the state. `testStorageChecks()` registers one test per check, so one failed check doesn't hide the others. A check leaves the data as it found it, so the list can run more than once. A check that needs something the state says the seed left out is skipped when it runs, with the reason.
- **A removal** (`removeStorage()`) takes away everything the seed created. It needs only the state, and the Docker tier when the seed had it.

The smoke tests call the seed and then the checks in one run. The seed registers the removal for the end of the test file, also when it fails halfway. With `seedStorage({ keep: true })` the data stays, for a later process that runs the checks and then calls the removal itself.

A new thing to check about that data is a new entry in the list.

### Upgrade tests: seed, verify, clean up

The `upgrade` project runs the dataset in three steps, each a run of its own, with the update of the stack in between:

```sh
export SELF_HOSTED_STATE_DIR=/tmp/upgrade-state
pnpm test:self-hosted:upgrade upgrade/seed      # before the update
pnpm test:self-hosted:upgrade upgrade/verify    # after it, any number of times
pnpm test:self-hosted:upgrade upgrade/cleanup   # deletes the data and the saved state
```

`upgrade/cleanup` is also a test: data from before the update has to be deletable, with no row left and, on the file backend, no file left. The saved state holds a signed URL and two passwords, so don't keep it in logs or artifacts. The signed URL is valid for a day, so verify within that time. A second seed stops while the state of the first is there.

#### The whole flow

[`scripts/test-upgrade.sh`](scripts/test-upgrade.sh) runs an update from the previous release to `docker/` of your checkout, with a stack of its own:

```sh
pnpm install
sh e2e/self-hosted/scripts/test-upgrade.sh
```

It takes about three minutes with the images at hand. No other self-hosted stack may exist on the host.

1. Start a stack from the `docker/` of the newest `self-hosted/v*` tag, run the smoke suite on it and write the Storage dataset.
2. Run that stack's own `update.sh` against a scratch git repository that serves the new `docker/`, then `sh run.sh pull` and `sh run.sh recreate`, as a user does. A conflict or a failed `update.sh` ends the run.
3. Wait for the gateway with `smoke/health`, then run `upgrade/verify`, the smoke suite, `tests/test-container-logs.sh`, the user check and `upgrade/cleanup`.

The smoke run before the update is for comparison only. It uses the tests of your checkout, which can expect behavior that the previous release doesn't have, so it fails nothing. The only edits to the stack's compose files are the ones that the key scripts make, as on a real install: a change that conflicts with those lines fails the run. The script also adds an override file of its own, `docker-compose.upgrade-test.yml`, which lowers a file limit of Supavisor for hosts such as CI runners.

`--to <dir>` updates to another `docker/` directory, `--from <ref>` starts from another release, `--to-tag <tag>` sets the version that `update.sh` sees, `--config <name>` adds an override such as `logs`, `--slow` includes the slow cases and `--keep` leaves the stack and its data for a closer look. The reverse-proxy overrides are not supported.

### Images: read the header, never compare the bytes

An image that comes back from a transformation is judged by what its own header says: `imageInfo()` gives the format and the size. Assert on those, on the status and on the media type. Don't compare the bytes of an image, its length or its `ETag` with a stored value: encoders change their output between versions of imgproxy and its libraries. Two answers of the same run can be compared with each other, for example that a higher quality gives a larger file.

For a resize, the status and the media type are not enough: both are right when the size is wrong. Assert both dimensions of the answer.

The source images are in `fixtures/`, and a case uploads what it needs into a bucket from `createBucket()`. The files are committed. To change them, edit `fixtures/make.ts` and run `node e2e/self-hosted/fixtures/make.ts` from the root of the repository. It makes the PNG and SVG files itself, and needs two tools for the other formats: `sips`, which is part of macOS, for JPEG, GIF, TIFF, HEIC and BMP, and `cwebp` (for example from `brew install webp`) for WebP.

### Results of a run: a table per group

A group whose answers are worth comparing between two runs, for example before and after a change of an image tag, notes one row per case and writes them with `writeResults()` when `SELF_HOSTED_RESULTS_DIR` is set. The file has tab-separated values and a header line, and replaces the one of an earlier run.

The image transformation group writes `render.tsv` with the columns `case`, `status`, `content_type`, `format`, `dimensions`, `color` and `message` (what Storage said when it refused). A row is noted when the answer of a case is in, before the case asserts anything, so a case that fails an assertion is in the file. A case that is skipped or gets no answer has no row, and a run of a part of the file (`-t`) writes only the rows of that part. Where two answers are both right, for example because backends differ, the case accepts both and the file shows which one the stack gave.

The suite itself never compares two files.

### Realtime: wait for a change, then count

Realtime looks at the tables of the `supabase_realtime` publication once a minute. While the publication has no table it reads no changes, so a table that joins the empty publication of a stack whose Realtime already had a subscriber gets its first events up to a minute later. On a stack that had no subscriber yet, they arrive at once.

A test of Postgres Changes therefore doesn't count events right after the subscribe. It first writes a probe row until a change of it has arrived, as `changes.test.ts` does, and counts after that. The wait costs nothing on a fresh stack and up to a minute on one that ran the group a few minutes before.

- Subscribe with supabase-js, and take the message `Subscribed to PostgreSQL` as the sign that Realtime has the database subscription, not the status `SUBSCRIBED`: the channel is joined before the subscription exists.
- Grant `select` on the table to the role that subscribes. The stack gives the API roles nothing on a new table in `public`, and a subscription with a filter needs the role to read the column the filter names.
- A private channel needs policies on `realtime.messages`. Name them with `uniqueSqlName()`, limit them to a topic from `uniqueName()`, and remove the policies and the stored messages of that topic at the end. Realtime answers a join that the policies refuse after about five seconds.
- A table that joins or leaves the publication is a change for the whole stack: within a minute Realtime subscribes every Postgres Changes client again, without closing a connection, and a change that it reads in that moment doesn't reach them. `changes.test.ts` does this twice per run, with its one table. Keep that in mind before you run the group against a stack that serves real users, and don't add a second table where one will do.
- Close every client with `disconnectOnCleanup()`, so no socket stays open when the file ends.

### The Realtime soak

`SELF_HOSTED_REALTIME_SOAK_MINUTES=15 pnpm test:self-hosted smoke/realtime/changes` runs the Postgres Changes check and then keeps writing: a new row about every second until the time is up. Fractions work: `0.5` is half a minute. At the end it prints how many rows arrived, each time Realtime reported the database subscription, and the first 20 rows that did not arrive with the time of their insert. The case fails when a row is missing. A value that is not a number stops the run.

The soak is for behavior that needs time, such as work that Realtime does at an interval. Choose a duration longer than the interval you are interested in. CI never sets the variable.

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

Tests are not retried: a test that passes on a second attempt has still shown a problem. The one exception is marked with its ticket in `helpers/hello.ts`. A request to `hello` that gets no answer in time is sent once more, because the runtime can leave a request unanswered at the moment it retires a function's worker. A wrong answer is never tried again.

A `compose()` command is stopped after 25 seconds by default, which is below the default test timeout of 30 seconds, so a command can't outlive its test and overlap with the next one. A test that needs longer raises both: the test's `timeout` and the command's `timeoutMs`.

### Static tests: files, not a stack

A check belongs in `static/` when the files of `docker/` are enough to decide it. A check of what a running service does belongs in `smoke/`.

- **Never read the `.env` of the directory.** On a server it holds the secrets of a real install. Variables come from `.env.example` (`compose()`), or are made up. So nothing a static test prints can be a secret of a stack.
- **Import only helpers that need no stack**: `static.ts`, `update-fixture.ts`, `when.ts`, `dirs.ts`, `dotenv.ts`, `command.ts`. `env.ts` and what builds on it read the stack's `.env` when they load.
- **Write nothing into `docker/`.** A test that needs to change a file, such as the key generators, works on a copy in a directory from `scratchDir()`, which is removed when its group of tests ends.
- **Requirements, not branches**, as in the smoke tests: `staticNeed.compose()` for the `docker compose` command, `staticNeed.docker()` for a daemon that runs a container. A case without Docker is skipped with the reason. Set `SELF_HOSTED_DOCKER=1` where a skip must not go unnoticed, such as in CI.
- **A new override file next to the base file is covered when it exists**: `compose.test.ts` and `env-example.test.ts` find the `docker-compose.*.yml` files of the directory. A compose file in a subdirectory is not found. Add a row to `COMBINED` in `compose.test.ts` when a combination of overrides is documented or run somewhere.
- **A variable of `.env.example` that no compose file reads** is an entry of `NOT_READ` in `env-example.test.ts`, with what reads it instead.

#### Tests of `update.sh`

The files in `static/update/` run the real `update.sh` of the directory, and never against the network: `SUPABASE_REPO_URL` points at a git repository in a scratch directory.

- **A repository is a list of releases**, each with its files, and a deployment is laid down from one of them (`createUpstream()`, `layDown()`). Most cases use the two releases and the configured deployment of `standardUpstream()` and `standardDeployment()`, and add the files they need.
- **A scenario is a deployment of its own** with the runs of `update.sh` in it. A group of tests takes the result of its scenario in `beforeAll`, and each test asserts one thing about it. No group depends on what another one left behind.
- **The scenarios of a file start together**, with `scenarios()`: a run takes about a second, and scenarios share nothing. This is not `test.concurrent`: tests still run one at a time, and files do too.
- **Git is cut off from the configuration of the user and the machine**, for the commits of the scratch repository and for `update.sh`. Name the branch of a scratch repository: git's default differs between versions.
- **Compare a whole file** where the content is known, not a string in it: a merge that doubles a line or leaves a marker then fails. Where a run must write nothing, compare `treeState()` of the deployment before and after it.
- **To let a command fail**, put a stand-in first in the script's `PATH` (`standIn()`), which passes every other call on to the real command. Assert that the stand-in was reached, or the case passes when the script stops for another reason.
- **A case that says a value is not printed** searches the whole output for it. The values are made up, and say so (`do-not-print-...`).

#### Config validators

`static/validators.test.ts` asks each third-party image whether it accepts the config the stack mounts into it. A case takes the service from `docker compose config` (image, environment, mounts, entrypoint, command). Where the service's own start-up renders the config (Envoy, Kong, nginx, Caddy), the case runs that start-up as the compose file defines it and swaps only its last step, the start of the server, for the image's own check: `envoy --mode validate`, `kong config parse`, `nginx -t`, `caddy validate`. Vector reads its file as mounted, so its command is `vector validate`. So a config is checked in the form the service loads it, and a change to a compose file is followed without a change to the test.

- A value that the compose file takes from `.env` becomes a made-up one that names its variable. A value the compose file sets itself is kept.
- Containers run without a network and with the config mounted read-only. A container that has not ended after 45 seconds is removed, and the case fails.
- A case passes only when the image prints the line that says it accepted the config. So a start-up that no longer reaches the check fails the case.
- Envoy's bootstrap names two files that Envoy reads after it has started: the clusters, and the listeners that the gateway's entrypoint renders. Its validate mode ends before that. So the case validates the bootstrap as the gateway starts Envoy with it, and then one bootstrap that holds the clusters and the listeners.
- nginx tests whatever its config directory holds. The case also asks nginx for the config it tested and looks for the stack's server in it.
- A warning of a validator, such as a deprecated field, is printed once and fails nothing.

To check the config against another tag of an image, for example before an image is bumped, set the variable for it: `SELF_HOSTED_ENVOY_TAG`, `SELF_HOSTED_KONG_TAG`, `SELF_HOSTED_NGINX_TAG`, `SELF_HOSTED_CADDY_TAG` or `SELF_HOSTED_VECTOR_TAG`.

```sh
SELF_HOSTED_VECTOR_TAG=<tag> pnpm test:self-hosted:static static/validators -t Vector
```

An image at a pinned tag is pulled when this host doesn't have it. A tag from a variable is pulled every time, because the registry may have a newer image under it. A tag that the registry doesn't have fails the case with the registry's answer.

### The user check

[`docker/tests/test-self-hosted.sh`](../../docker/tests/test-self-hosted.sh) is not part of the suite. Users run it on their own server to see that an install or an update works, with `curl`, `jq` and Docker only, and CI runs it in every config. It has one happy path per service, is safe on real data and restarts nothing. New coverage goes into the suite: change the script only when a happy path changes. It must not subscribe to Postgres Changes, or the Realtime group waits up to a minute after it.

## Add a test

1. Find the group it belongs to. A new row in an existing table is better than a new test, and a new test is better than a new file.
2. State its requirements with `testWhen()` or `describeWhen()`.
3. Create only prefixed objects, and register their removal.
4. State what makes it fail: run it against a stack where the behavior is broken (an older image, a stopped service, a changed setting) and check that it fails for that reason.
5. Run `pnpm test:self-hosted` against the `default` config and against every config the test has a requirement for. For a static test, run `pnpm test:self-hosted:static`.
6. Check the package: `pnpm --filter e2e-self-hosted run typecheck`, `pnpm --filter e2e-self-hosted run lint` and `pnpm exec oxfmt --check e2e/self-hosted`.

## Port a shell check

The scripts in [`docker/tests`](../../docker/tests) are moving into this suite. When you port one:

- Port the behavior that is checked, one shell check at a time, and keep a list that maps each check to the test that replaces it or says why it was dropped. Put the list in the pull request.
- Keep the shell script running next to the suite until the port has passed in every config. Remove the script in a separate commit.
- New checks go into the suite, not into a shell script.
