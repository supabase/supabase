# Local two-project Supabase development stack

This directory contains a reproducible Docker Compose environment for exercising two isolated Supabase projects behind one local HTTP gateway and one SQL pooler. It is a development proof of concept, not a production deployment or a complete implementation of the project's final service inventory.

## Current implementation

Project A and project B each have a dedicated Supabase PostgreSQL container, GoTrue Auth, PostgREST, postgres-meta, Studio, and Edge Runtime. Envoy, Supavisor, Realtime, Storage API, imgproxy, and RustFS are shared. Storage metadata and Realtime tenant configuration use separate internal control databases; project files live in RustFS under Storage-managed tenant paths. The SQL database in each dedicated project container is named `postgres`.

| Component | Image pinned in `.env.full.example` | Local exposure |
| --- | --- | --- |
| PostgreSQL | `supabase/postgres:17.6.1.136` | Internal to the Compose network |
| Supavisor | `supabase/supavisor:2.9.13` | Session `127.0.0.1:25432`, transaction `127.0.0.1:26543`, admin API `127.0.0.1:24000` |
| GoTrue | `supabase/gotrue:v2.197.0` | Routed by Envoy |
| PostgREST | `postgrest/postgrest:v14.18` | Routed by Envoy |
| Realtime | `supabase/realtime:v2.148.3` | Routed by Envoy; local admin API `127.0.0.1:14001` |
| Storage API | `supabase/storage-api:v1.89.12` | Routed by Envoy; local admin API `127.0.0.1:18001` |
| imgproxy | `darthsim/imgproxy:v4.0.21` | Internal to the Compose network |
| postgres-meta | `supabase/postgres-meta:v0.100.0` | Internal to the Compose network, one per project |
| Edge Runtime | `supabase/edge-runtime:v1.77.9` | Routed by Envoy, one per project |
| Studio | `supabase/studio:2026.11.02-sha-a05e7ec` | `127.0.0.1:18010` (A), `127.0.0.1:18020` (B) |
| Envoy | `envoyproxy/envoy:v1.39.6` | `127.0.0.1:18000` |
| RustFS | `rustfs/rustfs:1.0.4` | S3 API `127.0.0.1:29000` |
| Internal PostgreSQL | `postgres:17.6-alpine` | No host ports |

Tags are explicitly pinned for repeatable local development. Review compatibility and release notes before changing them together. `.env.dev` contains generated credentials and stays outside Git.

## Local contracts

The gateway selects a project from the exact request authority:

| Project | API base URL | Studio |
| --- | --- | --- |
| A (`poc-a`) | `http://poc-a.localhost:18000` | `http://127.0.0.1:18010` |
| B (`poc-b`) | `http://poc-b.localhost:18000` | `http://127.0.0.1:18020` |

The local API paths are `/auth/v1`, `/rest/v1`, `/graphql/v1`, `/storage/v1`, `/realtime/v1`, and `/functions/v1`. Realtime WebSocket upgrades use the same project-specific host. Unknown hosts, unconfigured paths, and public paths to service administration endpoints fail closed. Envoy overwrites the forwarded-host value from the validated authority; the storage test includes a client-supplied forwarded-host attempt.

Use one Supabase client and one generated anon/publishable key for each project:

```ts
import { createClient } from '@supabase/supabase-js'

const supabaseA = createClient('http://poc-a.localhost:18000', '<TENANT_A_ANON_KEY>')
const supabaseB = createClient('http://poc-b.localhost:18000', '<TENANT_B_ANON_KEY>')
```

The local SQL application identities are `project_a_user.poc-a` and `project_b_user.poc-b`. Both connect to database `postgres` through Supavisor using the project-specific password in `.env.dev`. The session and transaction endpoints share the same tenant registry. Direct project PostgreSQL ports are not published.

Supavisor registration, Storage tenant registration, and Realtime tenant registration are currently performed by local Python scripts using their service admin APIs. Their admin ports are bound to loopback and must not be published or exposed through Envoy. Studio is also loopback-only in this local stack; this proof of concept does not implement the final internal-admin identity provider or a project control plane. Keep `service_role`, database admin, and service admin credentials in server-side/local-only contexts. They must never be put in a browser client or committed.

## Start and verify

Requirements: Docker Engine/Desktop with Compose v2, Python 3.10+, Node.js 20+, npm, and working loopback resolution for `*.localhost`. From this directory:

```sh
./scripts/full-stack.sh check
./scripts/full-stack.sh env
./scripts/full-stack.sh deps
./scripts/full-stack.sh config
./scripts/full-stack.sh up
./scripts/full-stack.sh verify
```

`env` creates `.env.dev` once, with unique A/B JWT keys and other random credentials, using mode `0600`; it refuses to overwrite an existing file and never prints secret values. The file is ignored by the directory's `.gitignore`. Keep the existing `.env` for the SQL-only PoC separate. The full-stack script always uses the fixed Compose project `supabase-multitenant-dev`, its own network, and its own named volumes.

Useful operations:

```sh
./scripts/full-stack.sh ps
./scripts/full-stack.sh logs api-gw
./scripts/full-stack.sh stop
./scripts/full-stack.sh down
```

`stop` stops this stack. `down` removes only this stack's containers and network and retains named volumes. Neither command targets the original Supabase Compose project or the SQL-only PoC. There is intentionally no volume-deletion command in this script; inspect the Compose project and backups before manually deleting any data.

## What `verify` exercises

The successful run on 27 November 2026 reported:

- Repeatable Supavisor tenant registration for A and B; session/transaction SQL routing; effective database, role, and project marker; rejection of invalid passwords, crossed credentials, changed usernames/database targets, and unknown tenants; per-tenant client limits; and recovery after Supavisor restart.
- Separate A/B REST and GraphQL results; pgvector nearest-neighbor RPC; Auth accounts for the same email with distinct project user IDs; owner-scoped RLS; and rejection of another project's Auth/REST token.
- Realtime Broadcast, Presence, and a published Postgres Changes table; A received its unique CDC probe and B did not. The JS verifier waits for the server to confirm the Postgres Changes subscription before sending the probe. This follows the [Realtime Postgres Changes guidance](https://supabase.com/docs/guides/realtime/postgres-changes); the fixture's row access is still governed by its database RLS policies.
- Shared Storage tenant registration; uploads and reads for same-named private objects in A/B; rejection of a cross-project credential; RustFS persistence; image transformation through imgproxy; and server-derived host routing despite a spoofed forwarded-host header.
- Project-specific Edge Function invocation, each querying its assigned REST/Postgres project; cross-project JWT rejection; Studio health; and denial of internal Realtime, Storage, and postgres-meta routes through the public gateway.
- A/B project marker, Auth health, and Storage object availability after restarting both project PostgreSQL containers.
- Storage roles per bucket: `viewer` reads only; `editor` uploads, replaces, and deletes only objects it uploaded; `admin` manages any object and bucket members, but cannot change its own membership. Covered by anon, outsider, cross-project, expired-JWT, live viewer-to-editor role change, and membership-cascade checks on `tenant-a-files`, and the viewer, editor, and admin checks on `tenant-b-files`. Signed URLs are verified in A and B: they expire, they are bound to their object, and a tampered token is rejected.

The check scripts exit non-zero on a failed assertion. `verify` runs the SQL PoC verification plus service checks and database restart/persistence checks. It is a local functional suite, not load testing or security certification.

## Scope still open

Passing these tests validates this A/B local base and only the behaviors listed above. It does not complete the final all-services acceptance criteria. In particular, the repository still needs a versioned inventory and acceptance matrix for Cron, Queues, logging/observability, and any other capabilities enabled by the selected fork; private Realtime channel authorization and reconnection; Auth email/recovery/provider flows; managed Edge Function upload, per-project secret lifecycle, and update flow; admin authorization and project lifecycle; broad Studio authorization; and a clean-install export/restore proof including users, roles, extensions, functions, and Storage objects.

The current `tenant-probe` Edge Function is a test fixture. The two tenants are provisioned by scripts rather than a dynamic management service. The RLS tables are fixtures, not a claim that every future application table will automatically have safe policies. The stack has not been tested in Minikube or deployed to an external cluster. No cluster-specific configuration or credentials belong in this directory.

## Directory map

- `compose.yaml` and `.env.example`: SQL-only Supavisor PoC; keep its environment and volumes separate.
- `compose.full.yaml`, `.env.full.example`, and `scripts/full-stack.sh`: full local A/B candidate stack and commands.
- `init/`: database bootstrap and project-specific test fixtures.
- `envoy/multitenant.yaml`: exact-host HTTP/WebSocket routes and default-deny behavior.
- `functions/tenant-probe/`: project-specific Edge Function fixture.
- `scripts/register_*.py`: idempotent local Supavisor, Storage, and Realtime tenant registration.
- `scripts/verify.py` and `scripts/verify_services.mjs`: SQL and service-level integration checks.
