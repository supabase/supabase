# Changelog

All notable changes to the Supabase self-hosted Docker configuration.

Changes are grouped by service rather than by change type. See [versions.md](./versions.md) for complete image version history and rollback information.

See per-service updates below for details. Only the most important changes relevant to [self-hosted Supabase](https://supabase.com/docs/guides/self-hosting) are included here. Image updates list the upstream changes most relevant to self-hosted below each version. For the full list of changes, refer to the release notes and changelogs of each individual service.

**Note:** Configuration updates marked with "requires [...] update" are already included in the latest version of the repository. Pull the latest changes or refer to the linked PR for manual updates. After updating `docker-compose.yml`, pull the latest images and recreate containers - use `docker compose pull && docker compose down && docker compose up -d`.

---

## Upcoming deprecations

⚠️ The following optional Compose override files and their associated services will be removed in a future release:

- `docker-compose.kong.yml` - Kong API gateway (superseded by Envoy)
- `docker-compose.s3.yml` - S3-compatible storage via MinIO (use the RustFS override instead)
- `docker-compose.pg15.yml` - Postgres 15 (Postgres 17 has been the default since [0.6.0](#060---2026-06-17))

If you depend on any of these overrides, plan to migrate before they are removed.

---

## Unreleased

### Postgres
- ⚠️ Changed: with the logs override, Postgres writes warnings and errors to its log, not only fatal errors, so they show up in the Postgres logs in Studio (requires `docker-compose.logs.yml` update) - PR [#56152](https://github.com/supabase/supabase/pull/56152)

### Documentation
- Added the check script to the [Docker guide](https://supabase.com/docs/guides/self-hosting/docker) and the [updating guide](https://supabase.com/docs/guides/self-hosting/updating), to run after an install or an update - PR [#56152](https://github.com/supabase/supabase/pull/56152)

### Utils and tests
- ⚠️ Changed: `tests/test-self-hosted.sh` is now a short check for your own server. It uses the new API keys, needs no URL argument and removes what it creates - PR [#56152](https://github.com/supabase/supabase/pull/56152)
- Added a test suite in `tests/self-hosted`, at the root of the repository: smoke tests against a running stack, static tests of the files in `docker/`, and a test of an update from the previous release - PR [#56152](https://github.com/supabase/supabase/pull/56152)
- Added `tests/docker-compose.nginx.test.yml`, a test override for a local certificate with nginx - PR [#56152](https://github.com/supabase/supabase/pull/56152)
- Removed `tests/test-auth-keys.sh`, `tests/test-functions-codes.sh`, `tests/test-functions-cors.sh`, `tests/test-response-sandbox.sh`, `tests/test-s3.sh`, `tests/test-update.sh` and `tests/test-upgrades-manifest.sh`. Their checks moved to the test suite in `tests/self-hosted`, at the root of the repository - PR [#56152](https://github.com/supabase/supabase/pull/56152)
- Removed `tests/test-s3-backend.sh`, `tests/docker-compose.rustfs.test.yml` and `tests/docker-compose.s3.test.yml` - PR [#56152](https://github.com/supabase/supabase/pull/56152)
- Fixed `update.sh` refusing to record a resolved update after a file it could not merge, and listing files that upstream did not change as merged - PR [#56152](https://github.com/supabase/supabase/pull/56152)

---

## [0.8.7](https://github.com/supabase/supabase/releases/tag/self-hosted/v0.8.7) - 2026-12-21

⚠️ **Note:** This update includes **important changes**. Please check the details below:
- Includes **security fixes** for Storage, Auth, Realtime, Supavisor, PgBouncer and nginx - updating is **strongly recommended**
- Edge Functions that use transformers.js or the `caches` global stop working with the new Edge Runtime. See the **Edge Runtime** section below
- Storage turns row level security back on for its own tables if it was disabled. See the **Storage** section below
- New installations no longer open new tables in `public` to the API roles by default. See the **Postgres** section below

### Documentation
- Updated the [restore from platform guide](https://supabase.com/docs/guides/self-hosting/restore-from-platform) with copying Storage objects after a database restore, the [Docker guide](https://supabase.com/docs/guides/self-hosting/docker) with enabling `docker-compose.override.yml`, and the [MCP guide](https://supabase.com/docs/guides/self-hosting/enable-mcp) with the tools available in self-hosted Studio - PRs [#55377](https://github.com/supabase/supabase/pull/55377), [#55356](https://github.com/supabase/supabase/pull/55356), [#55158](https://github.com/supabase/supabase/pull/55158), [#55353](https://github.com/supabase/supabase/pull/55353)
- Fixed details across the self-hosting guides (HTTPS proxy, S3, SAML SSO, restore, superuser access) and the Auth rate limit windows in [CONFIG.md](./CONFIG.md) - [merged PRs](https://github.com/supabase/supabase/pulls?q=is%3Apr+is%3Amerged+label%3Aself-hosted+label%3Adocumentation+merged%3A2026-11-30T16%3A00%3A00Z..2026-12-21+%28author%3Asudhi76+OR+author%3Aanh-nguyenn%29) (via [@sudhi76](https://github.com/sudhi76), [@anh-nguyenn](https://github.com/anh-nguyenn))
- Updated [CONFIG.md](./CONFIG.md) for the current image versions

### Utils and tests
- Changed: `generate-keys.sh`, `add-new-auth-keys.sh` and `rotate-new-api-keys.sh` fail when run without a terminal and without `--update-env`, instead of leaving `.env` unchanged - PR [#55214](https://github.com/supabase/supabase/pull/55214)
- Changed: `run.sh start`, `stop` and `recreate` remove containers of services that are no longer in `COMPOSE_FILE`, so switching overrides no longer fails on a port conflict - PR [#55266](https://github.com/supabase/supabase/pull/55266) (via [@sudhi76](https://github.com/sudhi76))
- Improved `update.sh` - PRs [#54189](https://github.com/supabase/supabase/pull/54189), [#54291](https://github.com/supabase/supabase/pull/54291), [#54745](https://github.com/supabase/supabase/pull/54745), [#54832](https://github.com/supabase/supabase/pull/54832) (via [@sudhi76](https://github.com/sudhi76), [@raunakpandey1](https://github.com/raunakpandey1), [@yyydddkkk](https://github.com/yyydddkkk), [@tahazarif10](https://github.com/tahazarif10))
- Fixed `setup.sh` continuing after a failed copy or plugin download, and `reset.sh` leaving the volumes of enabled overrides - PRs [#55154](https://github.com/supabase/supabase/pull/55154), [#55151](https://github.com/supabase/supabase/pull/55151) (via [@anh-nguyenn](https://github.com/anh-nguyenn))

### API gateway
- Fixed Envoy replacing a user JWT sent with a lower-case `bearer` scheme with the API key, so the request ran as `anon` (requires `volumes/api/envoy/lds.template.yaml` update) - PR [#55309](https://github.com/supabase/supabase/pull/55309) (via [@asigdel29](https://github.com/asigdel29))
- Updated [nginx-certbot](https://github.com/JonasAlfredsson/docker-nginx-certbot) to `6.2.0-nginx1.31.11` (requires `docker-compose.nginx.yml` update)
  - ⚠️ Fixed **security** issues in nginx, including a crash in TLS 1.3 handling that is reachable with the bundled configuration (CVE-2026-141128) - [nginx advisories](https://nginx.org/en/security_advisories.html)

### Studio
- Updated to `2026.12.21-sha-0ceff90`
  - Fixed a **security** issue in the bundled Node.js runtime (`JSON.parse`, CVE-2026-143945)

### Auth
- Updated to `v2.200.0` - [Changelog](https://github.com/supabase/auth/blob/master/CHANGELOG.md) | [Release](https://github.com/supabase/auth/releases/tag/v2.200.0)
  - Fixed **security** issues in dependencies: Go 1.27.5, go-jose and the SAML XML libraries - [auth#3009](https://github.com/supabase/auth/pull/3009)
  - Fixed a **security** issue in the OAuth 2.1 server; only affects setups that enabled it - [auth#3005](https://github.com/supabase/auth/pull/3005) | [GHSA-3vm6-7667-4q5h](https://github.com/supabase/auth/security/advisories/GHSA-3vm6-7667-4q5h)
- Changed: phone sign-up and autoconfirm are off by default in `.env.example` (an existing `.env` keeps its values), and the commented-out nonce check example now uses `GOTRUE_EXTERNAL_GOOGLE_SKIP_NONCE_CHECK` (requires `docker-compose.yml` update) - PRs [#54612](https://github.com/supabase/supabase/pull/54612), [#54609](https://github.com/supabase/supabase/pull/54609) (via [@sudhi76](https://github.com/sudhi76))
- Fixed Auth failing up to 10 requests after the database restarts or crashes (requires `docker-compose.yml` update) - PR [#55574](https://github.com/supabase/supabase/pull/55574) (via [@sudhi76](https://github.com/sudhi76))

### Realtime
- Updated to `v2.190.20` - [Release](https://github.com/supabase/realtime/releases/tag/v2.190.20)
  - Fixed **security** issues in dependencies (Phoenix, Mint) and the Erlang/OTP runtime - [realtime#2755](https://github.com/supabase/realtime/pull/2755), [realtime#2733](https://github.com/supabase/realtime/pull/2733)

### Storage
- Updated to `v1.112.8` - [Release](https://github.com/supabase/storage/releases/tag/v1.112.8)
  - Fixed a **security** issue in the bundled Node.js runtime (`JSON.parse`, CVE-2026-143945) - [storage#1851](https://github.com/supabase/storage/pull/1851)
  - Fixed a **security** issue in signed URL verification; only affects setups where `JWT_JWKS` lists keys that another party controls - [GHSA-96wh-5j83-x95c](https://github.com/supabase/storage/security/advisories/GHSA-96wh-5j83-x95c)
  - ⚠️ Changed: Storage turns row level security back on for its own tables if it was disabled. Requests as `anon` or `authenticated` then need policies - [storage#1837](https://github.com/supabase/storage/pull/1837)

### Postgres Meta
- Updated to `v1.1.1` - [Release](https://github.com/supabase/postgres-meta/releases/tag/v1.1.1)
  - Fixed a **security** issue: SQL injection through the role name when granting or revoking table and column privileges; the endpoints need the service role key - [postgres-meta#1180](https://github.com/supabase/postgres-meta/pull/1180)

### Edge Runtime
- Updated to `v1.82.0` - [Release](https://github.com/supabase/edge-runtime/releases/tag/v1.82.0)
  - ⚠️ Removed the built-in ONNX backend that transformers.js (`@huggingface/transformers`) used, and the `caches` global. Functions that use either now fail. `Supabase.ai.Session` is not affected - [edge-runtime#802](https://github.com/supabase/edge-runtime/pull/802)
- ⚠️ Changed: the Functions router maps the runtime's new error types. A request that can't get a worker returns `503 WORKER_UNAVAILABLE`, and a worker stopped mid-request `503 WORKER_RECLAIMED`. If you customized `volumes/functions/main/index.ts`, reconcile your changes (requires `docker-compose.yml` and `volumes/functions/main/index.ts` update) - PR [#54788](https://github.com/supabase/supabase/pull/54788) (via [@luizfelmach](https://github.com/luizfelmach))
- Added Prometheus metrics for Edge Functions at `/_internal/metrics` on the functions container, reachable only inside the Docker network, and `tests/test-functions-codes.sh` for the error codes (requires `volumes/functions/main/`, `volumes/api/envoy/lds.template.yaml` and `volumes/api/kong.yml` update) - PRs [#55131](https://github.com/supabase/supabase/pull/55131), [#54148](https://github.com/supabase/supabase/pull/54148) (via [@luizfelmach](https://github.com/luizfelmach))

### Postgres
- ⚠️ Changed the database initialization to revoke the default privileges of `anon`, `authenticated` and `service_role` on new tables, sequences and functions in `public`, for new installations only. Realtime Postgres Changes on such a table also needs `select` granted to the subscribing role, including `service_role` (requires `docker-compose.yml` and `volumes/db/privileges.sql` update) - [Changelog](https://github.com/orgs/supabase/discussions/45329) | PR [#55358](https://github.com/supabase/supabase/pull/55358)
- Removed an outdated copy of the `pg_net` grant function from the database initialization, with no change in behavior (requires `volumes/db/webhooks.sql` update) - PR [#55015](https://github.com/supabase/supabase/pull/55015)

### Supavisor
- Updated to `2.10.6` - [Release](https://github.com/supabase/supavisor/releases/tag/v2.10.6)
  - Fixed **security** issues in the Erlang/OTP runtime (now 29.1.3) and dependencies (Cowboy, Cowlib); not reachable through the published pooler ports by default - [supavisor#1310](https://github.com/supabase/supavisor/pull/1310), [supavisor#1318](https://github.com/supabase/supavisor/pull/1318)
- Updated PgBouncer to `v1.26.2-p0` (requires `docker-compose.pgbouncer.yml` update)
  - ⚠️ Fixed **security** issues reachable through the published pooler port, including an unauthenticated crash and a client running SQL as another user in transaction mode (CVE-2026-145687, CVE-2026-145683, CVE-2026-145678) - [PgBouncer news](https://github.com/pgbouncer/pgbouncer/blob/master/NEWS.md)

---

## [0.8.6](https://github.com/supabase/supabase/releases/tag/self-hosted/v0.8.6) - 2026-11-30

⚠️ **Note:** This update includes **important changes**. Please check the details below:
- Includes **security fixes** for Analytics (Logflare), Supavisor and nginx, and an Auth sign-up fix - updating is **strongly recommended**
- With the logs override, Logflare database migrations in this release are one-way. **Back up your database** before updating. See the **Analytics (Logflare)** section below

### Configuration
- Fixed timed-out health checks leaving zombie processes in the Studio and Postgres Meta containers (requires `docker-compose.yml` update) - PR [#53934](https://github.com/supabase/supabase/pull/53934) (via [@sudhi76](https://github.com/sudhi76))

### Documentation
- Updated the [Edge Functions guide](https://supabase.com/docs/guides/self-hosting/self-hosted-functions) with the supported sync Deno APIs and how workers are reused - PRs [#53971](https://github.com/supabase/supabase/pull/53971), [#53996](https://github.com/supabase/supabase/pull/53996), [#54013](https://github.com/supabase/supabase/pull/54013)
- Fixed details in the SAML SSO, auth hooks and phone MFA guides - PRs [#54065](https://github.com/supabase/supabase/pull/54065), [#54063](https://github.com/supabase/supabase/pull/54063), [#54061](https://github.com/supabase/supabase/pull/54061) (via [@sudhi76](https://github.com/sudhi76))
- Added imgproxy to the macOS Storage volume fix in the [Docker guide](https://supabase.com/docs/guides/self-hosting/docker) - PR [#53004](https://github.com/supabase/supabase/pull/53004) (via [@24tiy](https://github.com/24tiy))
- Updated [CONFIG.md](./CONFIG.md) for the current image versions - PRs [#54126](https://github.com/supabase/supabase/pull/54126), [#54129](https://github.com/supabase/supabase/pull/54129)

### Utils and tests
- Changed `add-new-auth-keys.sh` and `rotate-new-api-keys.sh` to use `node:26-alpine` when Node.js isn't installed - PR [#53589](https://github.com/supabase/supabase/pull/53589)

### API gateway
- Fixed `/functions/v1` returning 503 for about 2 minutes after startup on some hosts (requires `docker-compose.yml` and `volumes/api/envoy/cds.yaml` update) - PR [#54197](https://github.com/supabase/supabase/pull/54197) (reported by [@luizfelmach](https://github.com/luizfelmach))
- Fixed WebSockets and streamed responses from Edge Functions with the nginx override (requires `volumes/proxy/nginx/supabase-nginx.conf.tpl` update) - PR [#54067](https://github.com/supabase/supabase/pull/54067) (via [@sudhi76](https://github.com/sudhi76))
- Updated [nginx-certbot](https://github.com/JonasAlfredsson/docker-nginx-certbot) to `6.2.0-nginx1.31.10` (requires `docker-compose.nginx.yml` update)
  - Fixed a **security** issue in nginx with `ssl_early_data`, not used by the bundled configuration (CVE-2026-132779) - [nginx advisories](https://nginx.org/en/security_advisories.html)

### Studio
- Updated to `2026.11.30-sha-2135b29`

### Auth
- Updated to `v2.199.0` - [Changelog](https://github.com/supabase/auth/blob/master/CHANGELOG.md) | [Release](https://github.com/supabase/auth/releases/tag/v2.199.0)
  - Fixed sign-up returning a session for an existing user who had confirmed only their email or only their phone number - [auth#2964](https://github.com/supabase/auth/pull/2964)
- Fixed Auth opening a new database connection for every query (requires `docker-compose.yml` update) - PR [#54134](https://github.com/supabase/supabase/pull/54134)

### PostgREST
- Removed `PGRST_DB_USE_LEGACY_GUCS`, which PostgREST no longer reads - PR [#54133](https://github.com/supabase/supabase/pull/54133)

### Realtime
- Updated to `v2.177.1` - [Release](https://github.com/supabase/realtime/releases/tag/v2.177.1)
  - Removed the per-tenant join rate limit: `TENANT_MAX_JOINS_PER_SECOND` is no longer enforced - [realtime#2651](https://github.com/supabase/realtime/pull/2651)
  - Changed: clients can replay up to 200 stored broadcast messages, up from 25 (`BROADCAST_REPLAY_MAX_MESSAGES`, see [CONFIG.md](./CONFIG.md)) - [realtime#2572](https://github.com/supabase/realtime/pull/2572)

### Storage
- Updated to `v1.98.7` - [Release](https://github.com/supabase/storage/releases/tag/v1.98.7)
- Changed: signed upload URLs now expire after 2 hours instead of 60 seconds (requires `docker-compose.yml` update) - PR [#54142](https://github.com/supabase/supabase/pull/54142)
- Removed `POSTGREST_URL` and `GLOBAL_S3_PROTOCOL`, which Storage doesn't read, and Storage's startup dependency on PostgREST - PR [#54132](https://github.com/supabase/supabase/pull/54132)
- Fixed RustFS not restarting after it exits or the host reboots (requires `docker-compose.rustfs.yml` update) - PR [#54155](https://github.com/supabase/supabase/pull/54155) (via [@sudhi76](https://github.com/sudhi76))

### imgproxy
- Updated to `v4.0.25` - [Release](https://github.com/imgproxy/imgproxy/releases/tag/v4.0.25)
- Changed: imgproxy limits source files to 50 MB, keeps animations (up to 150 frames) and uses the same quality settings as the Supabase CLI (requires `docker-compose.yml` update) - PR [#54142](https://github.com/supabase/supabase/pull/54142)

### Edge Runtime
- Added structured request and runtime logs for Edge Functions (requires `volumes/functions/main/` and `volumes/logs/vector.yml` update) - PR [#53134](https://github.com/supabase/supabase/pull/53134) (via [@luizfelmach](https://github.com/luizfelmach))

### Supavisor
- Updated to `2.10.2` - [Release](https://github.com/supabase/supavisor/releases/tag/v2.10.2)
  - Fixed **security** issues in dependencies (Phoenix, Plug, Mint, JOSE); the affected endpoints aren't exposed by default - [supavisor#1289](https://github.com/supabase/supavisor/pull/1289)
  - Fixed clients that send an empty connection parameter, such as pgx with an empty `application_name`, being rejected - [supavisor#1295](https://github.com/supabase/supavisor/pull/1295)

### Analytics (Logflare)
- Updated to `1.56.0` - [Release](https://github.com/Logflare/logflare/releases/tag/v1.56.0)
  - ⚠️ Fixed a **security** issue: unauthenticated remote code execution via BERT request bodies. The Analytics port isn't exposed outside the Docker network by default - [GHSA-9vrw-v58h-6x3j](https://github.com/Logflare/logflare/security/advisories/GHSA-9vrw-v58h-6x3j)
  - Fixed **security** issues in the Erlang/OTP and Elixir runtime - [GHSA-gr2q-vcfm-7c49](https://github.com/Logflare/logflare/security/advisories/GHSA-gr2q-vcfm-7c49)
  - ⚠️ Changed: adds one-way database migrations; Logflare's job tables are now created in the `_analytics` schema. Rolling back to `1.50.15` isn't tested
- Fixed `docker compose stop` killing Analytics before it finished shutting down (requires `docker-compose.logs.yml` update) - PR [#54193](https://github.com/supabase/supabase/pull/54193)

---

## [0.8.5](https://github.com/supabase/supabase/releases/tag/self-hosted/v0.8.5) - 2026-11-23

⚠️ **Note:** This update includes **important changes**. Please check the details below:
- Includes **security fixes** for Auth, Storage, Supavisor, PgBouncer, nginx and Kong - updating is **strongly recommended**
- Realtime database migrations in this release are one-way: rolling back to the previous Realtime version breaks Postgres Changes. **Back up your database** before updating. See the **Realtime** section below
- HTML and SVG files opened directly in the browser from Storage, the Data API or Edge Functions can no longer run scripts. See the **API gateway** section below
- With the logs override, Vector needs a new environment variable or logs stop arriving. `update.sh` applies it. See the **Analytics (Logflare)** section below

### Documentation
- Added a guide for [configuring the OAuth 2.1 server](https://supabase.com/docs/guides/self-hosting/self-hosted-oauth-server) - PR [#53544](https://github.com/supabase/supabase/pull/53544)
- Fixed the nginx template variable name in the [HTTPS proxy guide](https://supabase.com/docs/guides/self-hosting/self-hosted-proxy-https) - PR [#53740](https://github.com/supabase/supabase/pull/53740) (via [@sudhi76](https://github.com/sudhi76))

### API gateway
- ⚠️ Changed: the gateway adds a `Content-Security-Policy` to responses on `/storage/v1/`, `/rest/v1/` and `/functions/v1/`, so HTML or SVG opened directly in the browser can't run scripts or load other resources. `<img>`, `fetch` and downloads are unaffected (requires `volumes/api/envoy/lds.template.yaml` and `volumes/api/kong.yml` update) - PR [#53466](https://github.com/supabase/supabase/pull/53466)
- Changed: Studio routes (`/`, `/mcp`, `/api/mcp`) no longer allow cross-origin requests (requires `volumes/api/envoy/lds.template.yaml` and `volumes/api/kong.yml` update) - PR [#53546](https://github.com/supabase/supabase/pull/53546)
- Fixed the OAuth 2.1 server endpoints requiring an API key at the gateway (requires `volumes/api/envoy/lds.template.yaml` and `volumes/api/kong.yml` update) - PR [#53542](https://github.com/supabase/supabase/pull/53542)
- Fixed Envoy cutting off responses after 30 seconds, such as long downloads; requests now time out after 5 idle minutes (requires `volumes/api/envoy/lds.template.yaml` update) - PR [#51620](https://github.com/supabase/supabase/pull/51620) (via [@mandar1045](https://github.com/mandar1045))
- Fixed the nginx override rejecting request bodies over 1 MB outside Storage (requires `volumes/proxy/nginx/supabase-nginx.conf.tpl` update) - PR [#53039](https://github.com/supabase/supabase/pull/53039) (via [@24tiy](https://github.com/24tiy))
- Fixed dashboard basic auth breaking after `caddy reload` with the Caddy override (requires `docker-compose.caddy.yml` and `volumes/proxy/caddy/Caddyfile` update) - PR [#52717](https://github.com/supabase/supabase/pull/52717) (via [@24tiy](https://github.com/24tiy))
- Updated [nginx-certbot](https://github.com/JonasAlfredsson/docker-nginx-certbot) to `6.2.0-nginx1.31.9` (requires `docker-compose.nginx.yml` update)
  - ⚠️ Fixed **security** issues in HTTP/2 and TLS 1.3 handling, reachable with the bundled configuration (CVE-2026-123007, CVE-2026-123633, CVE-2026-118899) - [nginx advisories](https://nginx.org/en/security_advisories.html)
- Updated Kong to `3.9.5` (requires `docker-compose.kong.yml` update) - [Changelog](https://github.com/Kong/kong/blob/release/3.9.x/CHANGELOG.md#395)
  - ⚠️ Fixed **security** issues in HTTP/2 handling (CVE-2026-123007, CVE-2026-123633)

### Studio
- Updated to `2026.11.23-sha-4a73166`

### Auth
- Updated to `v2.198.0` - [Changelog](https://github.com/supabase/auth/blob/master/CHANGELOG.md) | [Release](https://github.com/supabase/auth/releases/tag/v2.198.0)
  - ⚠️ Fixed a **security** issue: a crafted request could crash Auth (Go 1.27.4, GO-2026-6859) - [auth#2922](https://github.com/supabase/auth/pull/2922)
  - Fixed a **security** issue in the OAuth 2.1 server; only affects setups that enabled it
  - Changed: a magic link, email OTP or recovery for an unconfirmed account now clears a password set before confirmation - [auth#2887](https://github.com/supabase/auth/pull/2887)

### Realtime
- Updated to `v2.174.6` - [Release](https://github.com/supabase/realtime/releases/tag/v2.174.6)
  - ⚠️ Changed: adds one-way database migrations. Rolling back to `v2.148.3` makes Postgres Changes subscriptions fail with error 42P10 until you recreate the old index: `CREATE UNIQUE INDEX IF NOT EXISTS subscription_subscription_id_entity_filters_action_filter_selec ON realtime.subscription USING btree (subscription_id, entity, filters, action_filter, COALESCE(selected_columns, '{}'::text[]));`
  - Added broadcast persistence: clients can store private-channel broadcasts for replay if an RLS policy on `realtime.messages` allows it - [realtime#2235](https://github.com/supabase/realtime/pull/2235)
  - Fixed Postgres Changes filters on array columns stopping all changes, and large `in` filters - [realtime#2362](https://github.com/supabase/realtime/pull/2362), [realtime#2097](https://github.com/supabase/realtime/pull/2097)
- ⚠️ Changed: Realtime generates its Erlang cookie at startup, binds its internal RPC port to loopback and disables cluster discovery. Multi-node setups must set `RELEASE_COOKIE` (requires `docker-compose.yml`, `.env`, and `volumes/realtime/docker-entrypoint.sh` update) - PR [#53175](https://github.com/supabase/supabase/pull/53175)

### Storage
- Updated to `v1.98.6` - [Release](https://github.com/supabase/storage/releases/tag/v1.98.6)
  - ⚠️ Fixed S3 protocol requests for unsupported operations, such as `PutObjectTagging`, overwriting or deleting objects - [storage#1722](https://github.com/supabase/storage/pull/1722)
  - ⚠️ Fixed **security** issues in dependencies: a denial of service in multipart upload parsing (`@fastify/multipart`, GHSA-5849-5m6q-9632) - [storage#1704](https://github.com/supabase/storage/pull/1704)
  - Fixed TUS uploads ignoring a bucket size limit of 0, and Storage not recovering after a database connection drop - [storage#1668](https://github.com/supabase/storage/pull/1668), [storage#1730](https://github.com/supabase/storage/pull/1730)
- Updated RustFS to `1.0.6` (requires `docker-compose.rustfs.yml` update)

### imgproxy
- Updated to `v4.0.24`, now from `ghcr.io/imgproxy/imgproxy` (requires `docker-compose.yml` update) - [Changelog](https://github.com/imgproxy/imgproxy/blob/master/CHANGELOG.md) | [Release](https://github.com/imgproxy/imgproxy/releases/tag/v4.0.24)

### Postgres Meta
- Updated to `v0.100.1`, rebuilt on Node.js 22.23.5 with its security fixes - [Release](https://github.com/supabase/postgres-meta/releases/tag/v0.100.1)

### Edge Runtime
- Updated to `v1.79.2` - [Release](https://github.com/supabase/edge-runtime/releases/tag/v1.79.2)
  - Changed: functions using built-in ONNX inference (`Supabase.ai.Session`) now log a deprecation warning - [edge-runtime#769](https://github.com/supabase/edge-runtime/pull/769)

### Supavisor
- Updated to `2.10.1` - [Release](https://github.com/supabase/supavisor/releases/tag/v2.10.1)
  - Fixed **security** issues in dependencies and the Erlang/OTP runtime (27.3.4.19); the image is now based on Debian 13
  - Fixed transaction-mode clients hanging with 4 or more pipelined queries - [supavisor#1207](https://github.com/supabase/supavisor/pull/1207)
- Updated PgBouncer to `v1.26.1-p0` (requires `docker-compose.pgbouncer.yml` update)
  - ⚠️ Fixed **security** issues reachable through the published pooler port, including unauthenticated crashes (CVE-2026-19888, CVE-2026-6668, CVE-2026-107349, CVE-2026-107350) - [PgBouncer news](https://github.com/pgbouncer/pgbouncer/blob/master/NEWS.md)
  - Changed: `search_path` passed at connect time is now ignored, not rejected, so it can't leak between clients (`IGNORE_STARTUP_PARAMETERS`). Use `SET LOCAL search_path` or schema-qualified names - [pgbouncer#1635](https://github.com/pgbouncer/pgbouncer/issues/1635)

### Analytics (Logflare)
- Updated Vector to `0.62.0-alpine` (requires `docker-compose.logs.yml` update) - [Release](https://github.com/vectordotdev/vector/releases/tag/v0.62.0)
  - ⚠️ Changed: Vector 0.57+ expands `${VAR}` in its config only with `VECTOR_DANGEROUSLY_ALLOW_ENV_VAR_INTERPOLATION: "true"`, now set in `docker-compose.logs.yml`. Without it, logs stop arriving - [vector#25699](https://github.com/vectordotdev/vector/pull/25699)

---

## [0.8.4](https://github.com/supabase/supabase/releases/tag/self-hosted/v0.8.4) - 2026-11-05

⚠️ **Note:** This update includes **important changes**. Please check the details below:
- Includes **security fixes** for Storage - updating is **strongly recommended**
- The API gateway no longer adds CORS headers to Edge Functions responses: functions called from a browser must handle CORS themselves. See the **API gateway** section below
- The functions container now has a default memory limit of 2 GiB. If your functions need more, set `FUNCTIONS_MEMORY_LIMIT` in `.env` before updating. See the **Edge Runtime** section below
- The Realtime known issue from 0.8.3 is fixed, and the `REGION: us-east-1` workaround is no longer needed. See the **Realtime** section below

### Documentation
- Added a **Memory management** section to the [Edge Functions](https://supabase.com/docs/guides/self-hosting/self-hosted-functions) guide, covering the shared container memory budget, the per-worker limit and idle-worker cleanup - PR [#51958](https://github.com/supabase/supabase/pull/51958) (via [@luizfelmach](https://github.com/luizfelmach))
- Explained how to trace a main worker `BOOT_ERROR` that includes a `(ref: <uuid>)` in the Edge Functions troubleshooting guide - PR [#51811](https://github.com/supabase/supabase/pull/51811) (via [@luizfelmach](https://github.com/luizfelmach))

### API gateway
- ⚠️ Changed the `/functions/v1/` route to leave CORS to the function, as on the platform. The gateway no longer answers preflight requests or adds CORS headers to function responses, so the function's own CORS policy applies. Functions called from a browser must handle CORS themselves, see [CORS support for Edge Functions](https://supabase.com/docs/guides/functions/cors) (requires `volumes/api/envoy/lds.template.yaml` and `volumes/api/kong.yml` update) - PR [#52709](https://github.com/supabase/supabase/pull/52709)
- Fixed requests failing with a 503 for up to about 30 seconds after `docker compose up -d` recreates a service that gets a new IP address: Envoy now drops removed hosts at the next DNS refresh (requires `volumes/api/envoy/cds.yaml` update) - PR [#52968](https://github.com/supabase/supabase/pull/52968)
- Updated Envoy to `v1.39.6` - [Release](https://github.com/envoyproxy/envoy/releases/tag/v1.39.6)
  - Fixed **security** issues in Envoy filters and its TLS library; the bundled configuration doesn't use the affected filters (OAuth2, API key authentication, Brotli decompression) - [GHSA-3wvj-j6qm-62mr](https://github.com/envoyproxy/envoy/security/advisories/GHSA-3wvj-j6qm-62mr), [GHSA-8vc2-jrm4-835w](https://github.com/envoyproxy/envoy/security/advisories/GHSA-8vc2-jrm4-835w), [GHSA-47vj-9r25-wv5j](https://github.com/envoyproxy/envoy/security/advisories/GHSA-47vj-9r25-wv5j)
- Updated [nginx-certbot](https://github.com/JonasAlfredsson/docker-nginx-certbot) to `6.2.0-nginx1.31.8` (requires `docker-compose.nginx.yml` update)
  - Fixed **security** issues in nginx, including a buffer overflow when evaluating variables (CVE-2026-93479) - [nginx changes](https://nginx.org/en/CHANGES)

### Studio
- Updated to `2026.11.02-sha-a05e7ec`

### Realtime
- Updated to `v2.148.3` - [Release](https://github.com/supabase/realtime/releases/tag/v2.148.3)
  - Fixed a **security** issue: crafted tenant IDs could give access to another tenant's private channels; the default setup, with a single tenant, isn't affected - [GHSA-2rcv-vpjw-5g6c](https://github.com/supabase/realtime/security/advisories/GHSA-2rcv-vpjw-5g6c)
  - Fixed Realtime restarting its database connection and Postgres Changes replication every 10 minutes (the 0.8.3 known issue). If you added `REGION: us-east-1` as a workaround, you can remove it - [realtime#2290](https://github.com/supabase/realtime/pull/2290)
  - Changed: Postgres Changes subscriptions now match schema and table names exactly; before, `_` and `%` in a name could also match other tables - [realtime#2285](https://github.com/supabase/realtime/pull/2285)
  - Fixed **security** issues in dependencies: jose, used for JWT verification - [realtime#2438](https://github.com/supabase/realtime/pull/2438)

### Storage
- Updated to `v1.89.12` - [Release](https://github.com/supabase/storage/releases/tag/v1.89.12)
  - ⚠️ Fixed **security** issues in dependencies: a denial of service in multipart upload parsing (`@fastify/busboy`), reachable in the default setup - [storage#1659](https://github.com/supabase/storage/pull/1659)
  - Fixed a **security** issue: signed S3 protocol requests and presigned URLs could be replayed after their intended lifetime by someone who captured them - [GHSA-2p28-q2vx-mw6w](https://github.com/supabase/storage/security/advisories/GHSA-2p28-q2vx-mw6w), [storage#1578](https://github.com/supabase/storage/pull/1578)
  - Changed: uploads, copies, moves and deletes blocked by a trigger on `storage.objects` now fail with `AccessDenied` instead of a 500, 409 or 404 - [storage#1600](https://github.com/supabase/storage/pull/1600)
  - Changed: resumable (TUS) uploads that receive no data for 60 seconds are now aborted, releasing their lock (`TUS_BODY_IDLE_TIMEOUT_MS`) - [storage#1478](https://github.com/supabase/storage/pull/1478)
- Updated RustFS to `1.0.4` (requires `docker-compose.rustfs.yml` update)

### imgproxy
- Updated to `v4.0.21` - [Changelog](https://github.com/imgproxy/imgproxy/blob/master/CHANGELOG.md) | [Release](https://github.com/imgproxy/imgproxy/releases/tag/v4.0.21)
  - Fixed **security** issues in the BMP and ICO image loaders and the SVG sanitizer; imgproxy 3.x no longer receives these fixes
  - Changed: the environment variables removed in imgproxy 4, such as `IMGPROXY_CONCURRENCY`, `IMGPROXY_READ_TIMEOUT` and `IMGPROXY_WRITE_TIMEOUT`, are now ignored without a warning. If you set any of them, check the imgproxy changelog for their replacements
  - Changed: grayscale images now stay grayscale, and SVGs sized in physical units (such as `pt`) are rasterized at 96 DPI instead of 72 when no width or height is given
  - Fixed image transformations of corrupt or truncated images returning a 500 instead of a 400

### Edge Runtime
- Updated to `v1.77.9` - [Release](https://github.com/supabase/edge-runtime/releases/tag/v1.77.9)
  - Fixed requests failing with "worker did not respond in time" when they arrive while a function is still starting - [edge-runtime#763](https://github.com/supabase/edge-runtime/pull/763)
  - Fixed **security** issues in dependencies: the bundled TLS root certificates trusted distrusted intermediates - [edge-runtime#756](https://github.com/supabase/edge-runtime/pull/756), [edge-runtime#758](https://github.com/supabase/edge-runtime/pull/758)
  - Changed: legacy root certificates such as DigiCert Global Root CA, GlobalSign Root CA and Baltimore CyberTrust Root were removed from the bundled store, so `fetch()` to a server whose certificate chains only to one of them now fails. To also trust the system store, add `DENO_TLS_CA_STORE: mozilla,system` to the `functions` service's `environment` in `docker-compose.yml`
- ⚠️ Changed: the functions container now has a default memory limit of 2 GiB, shared by all workers, and each worker can use up to 256 MiB. When memory runs low, idle workers are reclaimed. This also applies to existing deployments when updating `docker-compose.yml`. Set `FUNCTIONS_MEMORY_LIMIT` in `.env` to a suitable value before recreating the container. If memory exhaustion terminates the runtime, all functions are interrupted until the container restarts (requires `docker-compose.yml`, `.env`, `volumes/functions/main/index.ts`, and `volumes/functions/main/memory-pressure.ts` update) - PR [#51957](https://github.com/supabase/supabase/pull/51957) (via [@luizfelmach](https://github.com/luizfelmach))
- Fixed an unhandled promise rejection in the main worker terminating the runtime, which made every function unavailable until a restart. Errors that escape the request handler now return a `503 BOOT_ERROR` with a reference to look up in the logs. If you customized `volumes/functions/main/index.ts`, reconcile your changes (requires `volumes/functions/main/index.ts` update) - PR [#51353](https://github.com/supabase/supabase/pull/51353) (via [@luizfelmach](https://github.com/luizfelmach))
- Added CORS headers to the main worker's own error responses, such as `404 NOT_FOUND` and the `401` from JWT verification, so browsers can read them (requires `volumes/functions/main/index.ts` update) - PR [#52710](https://github.com/supabase/supabase/pull/52710)

---

## [0.8.3](https://github.com/supabase/supabase/releases/tag/self-hosted/v0.8.3) - 2026-10-16

⚠️ **Note:** This update includes **important changes**. Please check the details below:
- Includes **security fixes** for Storage and Realtime - updating is **strongly recommended**
- Storage database migrations in this release are one-way: rolling back to the previous Storage version after updating makes all uploads fail. **Back up your database** before updating. See the **Storage** section below
- Realtime has a known issue: Postgres Changes events can be missed for a few seconds every 10 minutes. See the **Realtime** section below for a workaround
- The bare `/.well-known/oauth-authorization-server` route was removed in favor of the platform-compatible discovery routes. See the **API gateway** section below

### Documentation
- Updated the [Edge Functions](https://supabase.com/docs/guides/self-hosting/self-hosted-functions) and [Envoy](https://supabase.com/docs/guides/self-hosting/self-hosted-envoy) guides with the current function limits, timeouts and error codes - PR [#50807](https://github.com/supabase/supabase/pull/50807) (via [@luizfelmach](https://github.com/luizfelmach))

### Utils and tests
- Fixed `reset.sh` deleting `volumes/storage/.gitkeep`, and updated the Edge Functions checks in `tests/test-auth-keys.sh` to work with `FUNCTIONS_VERIFY_JWT=true` - PR [#51108](https://github.com/supabase/supabase/pull/51108) (via [@luizfelmach](https://github.com/luizfelmach))

### API gateway
- Added API key handling to the `/functions/v1/` route: `sb_` publishable and secret keys are now translated for Edge Functions, as on other routes (requires `volumes/api/envoy/lds.template.yaml`, `volumes/api/kong.yml`, `volumes/api/kong-entrypoint.sh`, and `volumes/functions/main/index.ts` update) - PR [#46810](https://github.com/supabase/supabase/pull/46810)
- ⚠️ Changed the OAuth and OpenID Connect discovery routes to match the platform: added `/.well-known/oauth-authorization-server/auth/v1` (RFC 8414), made `/auth/v1/.well-known/oauth-authorization-server` and `/auth/v1/.well-known/openid-configuration` available without an API key, and removed the bare `/.well-known/oauth-authorization-server` route added in 0.8.2 (requires `volumes/api/envoy/lds.template.yaml`, `volumes/api/kong.yml`, `volumes/proxy/caddy/Caddyfile`, and `volumes/proxy/nginx/supabase-nginx.conf.tpl` update) - PR [#51493](https://github.com/supabase/supabase/pull/51493) (via [@singh-inder](https://github.com/singh-inder))
- Updated [nginx-certbot](https://github.com/JonasAlfredsson/docker-nginx-certbot) to `6.2.0-nginx1.31.6` (requires `docker-compose.nginx.yml` update)

### Studio
- Updated to `2026.10.12-sha-3699278`

### Auth
- Updated to `v2.197.0` - [Changelog](https://github.com/supabase/auth/blob/master/CHANGELOG.md) | [Release](https://github.com/supabase/auth/releases/tag/v2.197.0)
  - Changed: creating a user through the admin API, including **Create user** in Studio, now enforces the password strength policy - [auth#2758](https://github.com/supabase/auth/pull/2758)
  - Changed: changing a user's email or phone through the admin API now invalidates their pending confirmation, recovery and email change links - [auth#2757](https://github.com/supabase/auth/pull/2757)
  - Fixed the admin API accepting requests from banned users that hold an admin-role JWT - [auth#2759](https://github.com/supabase/auth/pull/2759)
  - Added opt-in MFA recovery codes (`GOTRUE_MFA_RECOVERY_CODES_*`, off by default)

### PostgREST
- Updated to `v14.18` - [Changelog](https://github.com/PostgREST/postgrest/blob/main/CHANGELOG.md) | [Release](https://github.com/PostgREST/postgrest/releases/tag/v14.18)
  - Fixed intermittent `PGRST303 JWT issued at future` errors - [postgrest#5233](https://github.com/PostgREST/postgrest/pull/5233)

### Realtime
- Updated to `v2.143.3` - [Release](https://github.com/supabase/realtime/releases/tag/v2.143.3)
  - ⚠️ Fixed a **security** issue: a client sending binary broadcasts could inject forged protocol messages, such as fake Postgres Changes events, into other subscribers on public channels using only the anon key - [GHSA-9vjf-j9f7-j42c](https://github.com/supabase/realtime/security/advisories/GHSA-9vjf-j9f7-j42c), [realtime#2266](https://github.com/supabase/realtime/pull/2266)
  - Changed: the container now runs as the non-root `nobody` user, so files you mount into it (for example `DB_SSL_CA_CERT`) must be readable by UID 65534 - [realtime#2207](https://github.com/supabase/realtime/pull/2207)
  - Changed: Postgres Changes subscriptions with an empty `select` list now return only primary key columns - [realtime#2140](https://github.com/supabase/realtime/pull/2140)
  - ⚠️ Known issue: every 10 minutes Realtime restarts its database connection and Postgres Changes replication, and changes made during the few seconds it takes to reconnect are not delivered to subscribers. If you rely on Postgres Changes, add `REGION: us-east-1` to the `realtime` service's `environment` in `docker-compose.yml` until the upstream fix is released - [realtime#2289](https://github.com/supabase/realtime/issues/2289)

### Storage
- Updated to `v1.81.0` - [Release](https://github.com/supabase/storage/releases/tag/v1.81.0)
  - ⚠️ Fixed a **security** issue: signed resumable (TUS) upload URLs could be used to upload or overwrite objects without authorization, bypassing RLS - [GHSA-8rrf-w776-x75g](https://github.com/supabase/storage/security/advisories/GHSA-8rrf-w776-x75g), [storage#1492](https://github.com/supabase/storage/pull/1492)
  - Fixed a **security** issue in Iceberg table access through the S3 protocol; the default setup, where Iceberg is disabled, isn't affected - [GHSA-67rp-h2mf-ph72](https://github.com/supabase/storage/security/advisories/GHSA-67rp-h2mf-ph72), [storage#1491](https://github.com/supabase/storage/pull/1491)
  - ⚠️ Changed: adds one-way database migrations, so rolling back to `v1.74.0` after upgrading makes all uploads fail. Back up your database before updating. If you ever ran Storage `v1.72.0`-`v1.72.3`, apply the fix from [storage#1394](https://github.com/supabase/storage/issues/1394) first
  - Added object versioning, off by default (`STORAGE_VERSIONING_ENABLED`); Studio doesn't support it on self-hosted yet - [storage#1347](https://github.com/supabase/storage/pull/1347)
- Updated RustFS to `1.0.1` (requires `docker-compose.rustfs.yml` update)

### Postgres Meta
- Updated to `v0.100.0` - [Release](https://github.com/supabase/postgres-meta/releases/tag/v0.100.0)
  - Changed: generated TypeScript types now include `ComputedFields` for every table and view, and zero-argument functions get `Args: Record<PropertyKey, never>`; expect diffs when you regenerate checked-in types - [postgres-meta#1155](https://github.com/supabase/postgres-meta/pull/1155)

### Edge Runtime
- Updated to `v1.77.4` - [Release](https://github.com/supabase/edge-runtime/releases/tag/v1.77.4)
  - Fixed `Math.E`, `Math.LN2`, `Math.LN10`, `Math.LOG2E` and `Math.LOG10E` returning truncated values on x86_64 (amd64) hosts - [edge-runtime#723](https://github.com/supabase/edge-runtime/issues/723)
  - Fixed an intermittent crash when several functions start at the same time on an empty Deno cache - [edge-runtime#747](https://github.com/supabase/edge-runtime/pull/747)
- Added structured error responses: the main worker now returns `{ code, message }` with an `sb-error-code` header (for example `404 NOT_FOUND` for an unknown function, `503 BOOT_ERROR`, `504 IDLE_TIMEOUT`), and the request idle timeout is now 150 seconds (requires `docker-compose.yml`, `volumes/functions/main/index.ts`, `volumes/api/envoy/lds.template.yaml`, and `volumes/api/kong.yml` update) - PR [#50589](https://github.com/supabase/supabase/pull/50589) (via [@luizfelmach](https://github.com/luizfelmach))
- Added up to 3 retries when a function worker retires before it handles a request (requires `volumes/functions/main/index.ts` and `volumes/proxy/nginx/supabase-nginx.conf.tpl` update) - PR [#50618](https://github.com/supabase/supabase/pull/50618) (via [@luizfelmach](https://github.com/luizfelmach))

### Supavisor
- Updated to `2.9.13` - [Release](https://github.com/supabase/supavisor/releases/tag/v2.9.13)
  - Changed: the image is now based on Debian 12 (bookworm) instead of Debian 11 (bullseye)
  - Changed: when the client connection limit is reached, Supavisor now waits 500 ms before returning the error, to slow down reconnect storms - [supavisor#1188](https://github.com/supabase/supavisor/pull/1188)
  - Added optional push of metrics to a remote endpoint (`METRICS_PUSHER_*`, off by default) - [supavisor#1184](https://github.com/supabase/supavisor/pull/1184)

### Analytics (Logflare)
- Updated to `1.50.15` - [Release](https://github.com/Logflare/logflare/releases/tag/v1.50.15)
  - Fixed **security** issues in dependencies: Bandit, Phoenix and cowboy (denial of service; the Analytics ports aren't exposed outside the Docker network by default) - [logflare#3749](https://github.com/Logflare/logflare/pull/3749)
  - Changed: Logflare now logs a harmless `ANTHROPIC_API_KEY is not set` warning at startup
  - Skipped `1.52.0` and later for now: they break log queries in Studio on the Postgres backend - [logflare#4158](https://github.com/Logflare/logflare/issues/4158)

---

## [0.8.2](https://github.com/supabase/supabase/releases/tag/self-hosted/v0.8.2) - 2026-09-23

### Documentation
- Added a new how-to guide [Custom OAuth/OIDC Providers](https://supabase.com/docs/guides/self-hosting/self-hosted-custom-oauth-providers) - PR [#49971](https://github.com/supabase/supabase/pull/49971) (via [@singh-inder](https://github.com/singh-inder/))

### Utils and tests
- Fixed `setup.sh` to work for non-root Docker users - PR [#50653](https://github.com/supabase/supabase/pull/50653) (via [@oliveres](https://github.com/oliveres), [@Harsh4r0ra](https://github.com/Harsh4r0ra), and [@melcheikh](https://github.com/melcheikh))

### API gateway
- Added `/.well-known/oauth-authorization-server` route to Caddy and nginx configuration (requires `volumes/proxy/caddy/Caddyfile` and `volumes/proxy/nginx/supabase-nginx.conf.tpl` update) - PR [#50306](https://github.com/supabase/supabase/pull/50306) (via [@mandar1045](https://github.com/mandar1045))

### Storage
- Added `volumes/storage/.gitkeep` to simplify the initial setup with rootless Docker - PR [#50299](https://github.com/supabase/supabase/pull/50299) (via [@sidgaikwad](https://github.com/sidgaikwad))

### Edge Runtime
- Updated main worker to follow the `{ code, message }` format for errors (requires `volumes/functions/main/index.ts` update) - PR [#48012](https://github.com/supabase/supabase/pull/48012) (via [@7ttp](https://github.com/7ttp))

### Postgres
- ⚠️ Removed `app.settings.jwt_secret` from the database initialization - PR [#45003](https://github.com/supabase/supabase/pull/45003) (via [@rxxbyy](https://github.com/rxxbyy))
- ⚠️ Added an additional grant for `supabase_functions_admin` on database initialization - PR [#46526](https://github.com/supabase/supabase/pull/46526) (via [@narendraio](https://github.com/narendraio))

---

## [0.8.1](https://github.com/supabase/supabase/releases/tag/self-hosted/v0.8.1) - 2026-09-09

### Configuration
- Added an optional [PgBouncer](https://www.pgbouncer.org/) override (requires `docker-compose.pgbouncer.yml`) as an alternative to the default Supavisor pooler - PR [#49052](https://github.com/supabase/supabase/pull/49052) (via [@singh-inder](https://github.com/singh-inder/))

### Documentation
- Added a new guide [Accessing Postgres](https://supabase.com/docs/guides/self-hosting/accessing-postgres) - PR [#49303](https://github.com/supabase/supabase/pull/49303)
- Added new how-to guides (configuring [auth hooks](https://supabase.com/docs/guides/self-hosting/self-hosted-auth-hooks), [passkeys](https://supabase.com/docs/guides/self-hosting/self-hosted-passkeys)) - PR [#43372](https://github.com/supabase/supabase/pull/43372), PR [#48954](https://github.com/supabase/supabase/pull/48954) (via [@singh-inder](https://github.com/singh-inder/))

### API gateway
- Updated Envoy to `v1.39.1` - [Release](https://github.com/envoyproxy/envoy/releases/tag/v1.39.1)
- Changed CORS configuration for `/pg` route (requires `docker-compose.yml`, `volumes/api/envoy/docker-entrypoint.sh`, `volumes/api/envoy/lds.template.yaml` update) - PR [#49136](https://github.com/supabase/supabase/pull/49136)
- Updated [nginx-certbot](https://github.com/JonasAlfredsson/docker-nginx-certbot) to `6.2.0-nginx1.31.5` (requires `docker-compose.nginx.yml` update)

### Studio
- Updated to `2026.09.07-sha-7996410`

### MCP Server
- Updated to `v0.11.0` - [Release](https://github.com/supabase/mcp/releases/tag/mcp-server-supabase-v0.11.0)

### Auth
- Updated to `v2.196.0` - [Changelog](https://github.com/supabase/auth/blob/master/CHANGELOG.md) | [Release](https://github.com/supabase/auth/releases/tag/v2.196.0)

### PostgREST
- Updated to `v14.17` - [Changelog](https://github.com/PostgREST/postgrest/blob/main/CHANGELOG.md) | [Release](https://github.com/PostgREST/postgrest/releases/tag/v14.17)

### Realtime
- Updated to `v2.134.10` - [Release](https://github.com/supabase/realtime/releases/tag/v2.134.10)

### Storage
- Updated to `v1.74.0` - [Release](https://github.com/supabase/storage/releases/tag/v1.74.0)
- Updated RustFS to `v1.0.0-rc.5` (requires `docker-compose.rustfs.yml` update)

### imgproxy
- Updated to `v3.31.4` - [Changelog](https://github.com/imgproxy/imgproxy/blob/master/CHANGELOG.md) | [Release](https://github.com/imgproxy/imgproxy/releases/tag/v3.31.4)

### Postgres Meta
- Updated to `v0.99.0` - [Release](https://github.com/supabase/postgres-meta/releases/tag/v0.99.0)

### Edge Runtime
- Updated to `v1.76.2` - [Release](https://github.com/supabase/edge-runtime/releases/tag/v1.76.2)
- Changed the main worker to use `@supabase/server` (requires `volumes/functions/deno.jsonc` and `volumes/functions/main/index.ts` update) - PR [#48996](https://github.com/supabase/supabase/pull/48996)

### Supavisor
- Updated to `2.9.12` - [Release](https://github.com/supabase/supavisor/releases/tag/v2.9.12)

### Analytics (Logflare)
- Updated to `1.50.10` - [Release](https://github.com/Logflare/logflare/releases/tag/v1.50.10)

---

## [0.8.0](https://github.com/supabase/supabase/releases/tag/self-hosted/v0.8.0) - 2026-08-11

⚠️ **Note:** This update contains **breaking changes**. Make sure to read the **important** details below:
- Envoy is now the default API gateway, replacing Kong. Kong stays available as an opt-in override with `sh run.sh config add kong`. See the [heads-up discussion](https://github.com/orgs/supabase/discussions/48048) and [Update Your Self-Hosted Deployment](https://supabase.com/docs/guides/self-hosting/updating) - PR [#48153](https://github.com/supabase/supabase/pull/48153)

### Configuration
- ⚠️ Added `API_GW_HTTP_PORT` (falls back to `KONG_HTTP_PORT`; requires `.env` and `docker-compose.yml` update) - PR [#48153](https://github.com/supabase/supabase/pull/48153)

### Documentation
- Updated several self-hosting how-to guides to reflect the current configuration - PR [#48153](https://github.com/supabase/supabase/pull/48153)
- Updated architecture diagram for self-hosted Supabase - PR [#48763](https://github.com/supabase/supabase/pull/48763)

### Utils and tests
- Updated `tests/` to match the API gateway switch to Envoy - PR [#48153](https://github.com/supabase/supabase/pull/48153)

### API gateway
- ⚠️ Changed the default API gateway from Kong to Envoy; the `kong` service is now `api-gw` (requires `docker-compose.yml` update) - PR [#48153](https://github.com/supabase/supabase/pull/48153)
- Changed `docker-compose.envoy.yml` to a no-op shim now that Envoy is the default (requires `docker-compose.envoy.yml` update) - PR [#48153](https://github.com/supabase/supabase/pull/48153)
- Added an optional override for Kong (requires new `docker-compose.kong.yml`) - PR [#48153](https://github.com/supabase/supabase/pull/48153)
- Updated the Caddy and nginx reverse proxies to forward to `api-gw` (requires `docker-compose.caddy.yml`, `docker-compose.nginx.yml`, `volumes/proxy/caddy/Caddyfile`, and `volumes/proxy/nginx/supabase-nginx.conf.tpl` update) - PR [#48153](https://github.com/supabase/supabase/pull/48153)

---

## [0.7.2](https://github.com/supabase/supabase/releases/tag/self-hosted/v0.7.2) - 2026-08-04

### Utils and tests
- Fixed `update.sh` overwriting itself during an update; the new `update.sh` is now staged as `update.sh.new` for review instead of replacing the running script - PR [#48690](https://github.com/supabase/supabase/pull/48690)
- `update.sh` now fetches only the `docker/` directory (partial clone), making updates substantially faster and lighter - PR [#48690](https://github.com/supabase/supabase/pull/48690)

---

## [0.7.1](https://github.com/supabase/supabase/releases/tag/self-hosted/v0.7.1) - 2026-08-03

### Configuration
- Added `SUPABASE_JWKS` configuration for Edge Functions to `docker-compose.yml` - PR [#45635](https://github.com/supabase/supabase/pull/45635)
- Added `upgrades.json` - a version-keyed manifest to gate breaking changes (required for `update.sh`) - PR [#47851](https://github.com/supabase/supabase/pull/47851)
- Updated `.gitignore` (required for `update.sh`)

### Documentation
- Added new how-to guides ([Custom Postgres Extensions](https://supabase.com/docs/guides/self-hosting/custom-postgres-extensions) and [Update Your Self-Hosted Deployment](https://supabase.com/docs/guides/self-hosting/updating)) - PR [#48203](https://github.com/supabase/supabase/pull/48203), PR [#48535](https://github.com/supabase/supabase/pull/48535)

### Utils and tests
- Added base version stamp to `setup.sh` (saved in `.supabase-version`, required for `update.sh`) - PR [#47848](https://github.com/supabase/supabase/pull/47848)
- Added `update.sh`. Refer to [Update Your Self-Hosted Deployment](https://supabase.com/docs/guides/self-hosting/updating) - PR [#47851](https://github.com/supabase/supabase/pull/47851)
- Added `SUPABASE_JWKS` configuration for Edge Functions to `utils/add-new-auth-keys.sh` - PR [#45635](https://github.com/supabase/supabase/pull/45635)
- Updated `tests/test-s3.sh` and `test-s3-backend.sh` - PR [#48500](https://github.com/supabase/supabase/pull/48500)

### API gateway
- Updated Kong to `3.9.3`
- Added `KONG_DNS_VALID_TTL` configuration environment variable (requires `docker-compose.yml` update) - PR [#47846](https://github.com/supabase/supabase/pull/47846)
- Updated Envoy to `v1.39.0` (requires `docker-compose.envoy.yml` update) - [Release](https://github.com/envoyproxy/envoy/releases/tag/v1.39.0)
- Updated [nginx-certbot](https://github.com/JonasAlfredsson/docker-nginx-certbot) to `6.2.0-nginx1.31.3` (requires `docker-compose.nginx.yml` update)

### Studio
- Updated to `2026.08.03-sha-022b374`
- Fixed URL generation for Edge Functions - PR [#47861](https://github.com/supabase/supabase/pull/47861) (via [@7ttp](https://github.com/7ttp))
- Fixed the Logs tab visibility in **Auth > Users** - PR [#48122](https://github.com/supabase/supabase/pull/48122) (via [@luizfelmach](https://github.com/luizfelmach/))

### Storage
- Changed RustFS image to `v1.0.0-beta.11` temporarily (requires `docker-compose.rustfs.yml` update) - PR [#48500](https://github.com/supabase/supabase/pull/48500)

### Edge Runtime
- Changed JWKS configuration mechanism for main worker (requires `docker-compose.yml` and `volumes/functions/main/index.ts` update) - PR [#45635](https://github.com/supabase/supabase/pull/45635)

---

## [0.7.0](https://github.com/supabase/supabase/releases/tag/self-hosted/v0.7.0) - 2026-07-07

⚠️ **Note:** This update contains **breaking changes**:
- Access to the OpenAPI spec at `/rest/v1/` via the anon (publishable) key has been removed. Requests using the service role or new secret API key are unaffected, and data access via `/rest/v1/your_table` or any client library continues to work as-is. See discussion [#42949](https://github.com/orgs/supabase/discussions/42949)
- `API_EXTERNAL_URL` has been updated to include the `/auth/v1` path prefix (e.g. `http://localhost:8000/auth/v1`), aligning self-hosted with the platform and CLI. This makes custom OAuth providers work out of the box and moves SAML SSO endpoints to `/auth/v1/sso/saml/*`. See discussion [#47093](https://github.com/orgs/supabase/discussions/47093) and PR [#47640](https://github.com/supabase/supabase/pull/47640)

### Configuration
- ⚠️ Added `KONG_ROUTER_FLAVOR` to the compose configuration for Kong (requires `docker-compose.yml` update) - PR [#45462](https://github.com/supabase/supabase/pull/45462)
- ⚠️ Changed the default `API_EXTERNAL_URL` in `.env.example` to contain `/auth/v1` - PR [#47640](https://github.com/supabase/supabase/pull/47640)
- ⚠️ Changed the default `PGRST_DB_SCHEMAS` to `public,graphql_public` in `.env.example` to avoid exposing `storage` (a protected schema)

### Documentation
- Minor updates to the how-to guides following the configuration changes

### Utils and tests
- Updated `setup.sh` to match the new `API_EXTERNAL_URL` configuration
- Updated `utils/generate-keys.sh` to also generate a unique `REALTIME_DB_ENC_KEY`
- Updated `tests/test-self-hosted.sh` and `tests/test-auth-keys.sh` to reflect the changes in the API gateway configuration

### API gateway
- ⚠️ Updated Kong and Envoy configuration to restrict access to PostgREST `/rest/v1/` (requires `docker-compose.yml`, `volumes/api/kong.yml` and `volumes/api/envoy` update) - PR [#45462](https://github.com/supabase/supabase/pull/45462) (via [@luizfelmach](https://github.com/luizfelmach/))
- ⚠️ Updated Kong and Envoy configuration to match the new `/auth/v1/sso` routing for SAML SSO (requires `docker-compose.yml`, `volumes/api/kong.yml` and `volumes/api/envoy` update) - PR [#47640](https://github.com/supabase/supabase/pull/47640)

### Studio
- Updated to `2026.07.07-sha-a6a04f2`
- Fixed the local SQL snippets not being shown in the SQL Editor - PR [#47403](https://github.com/supabase/supabase/pull/47403), PR [#47409](https://github.com/supabase/supabase/pull/47409)
- Fixed the exposed schemas and tables UI to properly reflect non-platform configuration (**Data API > Settings**) - PR [#47511](https://github.com/supabase/supabase/pull/47511)
- Fixed the behavior of the type generator (**Data API > Docs**) - PR [#47577](https://github.com/supabase/supabase/pull/47577)

### Auth
- ⚠️ Changed Auth configuration placeholders to match the new default `API_EXTERNAL_URL` (requires `docker-compose.yml` update) - PR [#47640](https://github.com/supabase/supabase/pull/47640)
- ⚠️ Changed `GOTRUE_JWT_ISSUER` to match the new default `API_EXTERNAL_URL` (requires `docker-compose.yml` update) - PR [#47640](https://github.com/supabase/supabase/pull/47640)

### Realtime
- ⚠️ Added a new configuration variable `REALTIME_DB_ENC_KEY` for Realtime with a fallback to the default value (requires `docker-compose.yml` update) - PR [#46021](https://github.com/supabase/supabase/pull/46021)

---

## [0.6.0](https://github.com/supabase/supabase/releases/tag/self-hosted/v0.6.0) - 2026-06-17

⚠️ **Note:** This update contains **breaking changes**. Make sure to read the **important** details below:
- **Postgres 17 is now the default**. Do not start Postgres 17 on an existing Postgres 15 data directory. See the [Upgrade to Postgres 17](https://supabase.com/docs/guides/self-hosting/postgres-upgrade-17) guide. Check the **Configuration** and **Postgres** sections for additional information
- API gateway configuration includes a **security fix** for Realtime routes - it is **strongly recommended** to add this update to any self-hosted Supabase instance running Realtime
- Studio and Postgres Meta configuration now use `postgres` and not `supabase_admin` to connect to Postgres

### Configuration
- ⚠️ Changed the default Postgres image to `supabase/postgres:17.6.1.136` - PR [#46981](https://github.com/supabase/supabase/pull/46981)
- ⚠️ Added `docker-compose.pg15.yml` - for deployments not yet upgraded, and as the rollback target for `utils/upgrade-pg17.sh` - PR [#46981](https://github.com/supabase/supabase/pull/46981)
- Updated `docker-compose.pg17.yml` to match the new default - PR [#46981](https://github.com/supabase/supabase/pull/46981)

### Documentation
- Updated the [Upgrade to Postgres 17](https://supabase.com/docs/guides/self-hosting/postgres-upgrade-17) how-to - PR [#46989](https://github.com/supabase/supabase/pull/46989)
- Updated the [New API Keys](https://supabase.com/docs/guides/self-hosting/self-hosted-auth-keys) and [Envoy API Gateway](https://supabase.com/docs/guides/self-hosting/self-hosted-envoy) how-to guides - PR [#46856](https://github.com/supabase/supabase/pull/46856)
- Updated [CONFIG.md](CONFIG.md) - PR [#47022](https://github.com/supabase/supabase/pull/47022)

### Utils and tests
- Updated `utils/upgrade-pg17.sh` (bumped Postgres image, added additional migrations), and `tests/test-pg17-upgrade.sh` (added tests for pg_cron) - PR [#46981](https://github.com/supabase/supabase/pull/46981)
- Updated `tests/test-self-hosted.sh` (added tests for resumable upload, modified tests for Realtime and GraphQL) - PR [#46731](https://github.com/supabase/supabase/pull/46731), PR [#46856](https://github.com/supabase/supabase/pull/46856), PR [#46981](https://github.com/supabase/supabase/pull/46981)
- Updated `tests/test-auth-keys.sh` (modified tests for Realtime) - PR [#46856](https://github.com/supabase/supabase/pull/46856)

### API gateway
- ⚠️ Updated Kong and Envoy configuration to block access to Realtime `/api/tenants` and `/api/openapi` endpoints. This is a **security fix** (requires `volumes/api/kong.yml` and `volumes/api/envoy` update) - PR [#46856](https://github.com/supabase/supabase/pull/46856)
- Updated entrypoint for Kong to use `/bin/sh` (requires `docker-compose.yml` update) - PR [#46873](https://github.com/supabase/supabase/pull/46873)

### Studio
- ⚠️ Updated `studio` configuration to use `postgres` instead of `supabase_admin` to connect to Postgres (requires `docker-compose.yml` update). See discussion [#46081](https://github.com/orgs/supabase/discussions/46081) and the [how-to guide](https://supabase.com/docs/guides/self-hosting/remove-superuser-access) for important information - PR [#47022](https://github.com/supabase/supabase/pull/47022)

### PostgREST
- Added healthcheck for `rest` (requires `docker-compose.yml` update) - PR [#46658](https://github.com/supabase/supabase/pull/46658)

### Postgres Meta
- ⚠️ Updated `meta` configuration to use `postgres` instead of `supabase_admin` to connect to Postgres (requires `docker-compose.yml` update) - PR [#47022](https://github.com/supabase/supabase/pull/47022)

### Edge Runtime
- Added healthcheck for `functions` (requires `docker-compose.yml` update) - PR [#46655](https://github.com/supabase/supabase/pull/46655)

### Postgres
- ⚠️ Updated the default image to `17.6.1.136` (from `15.8.1.085`). `pg_graphql` is now **disabled by default** on fresh installs. Databases that already use GraphQL keep it after an upgrade. See discussion [#46080](https://github.com/orgs/supabase/discussions/46080) and the [how-to guide](https://supabase.com/docs/guides/self-hosting/postgres-upgrade-17) for more information - PR [#46981](https://github.com/supabase/supabase/pull/46981)

---

## [0.5.0](https://github.com/supabase/supabase/releases/tag/self-hosted/v0.5.0) - 2026-06-03

⚠️ **Note:** This update includes **important changes**. Please check the details below.

### Configuration
- ⚠️ Logs and analytics are now [optional](https://github.com/orgs/supabase/discussions/46084) and were removed from the default `docker-compose.yml`. A new `docker-compose.logs.yml` override has been added. Check the main [configuration guide](https://supabase.com/docs/guides/self-hosting/docker#enabling-analytics) and the changes to Studio below for more information - PR [#45327](https://github.com/supabase/supabase/pull/45327) (via [@luizfelmach](https://github.com/luizfelmach/))
- ⚠️ Added `COMPOSE_FILE` to `.env.example` for configuring compose overrides (also used by `run.sh`) - PR [#45603](https://github.com/supabase/supabase/pull/45603)

### Documentation
- Added a new [reference list](https://github.com/supabase/supabase/blob/master/docker/CONFIG.md) of all configuration environment variables - PR [#46124](https://github.com/supabase/supabase/pull/46124)
- Updated the main installation and configuration [guide](https://supabase.com/docs/guides/self-hosting/docker) (added "quick start" path and opt-in for logs and analytics; removed the legacy JWT secrets generator) - PR [#46416](https://github.com/supabase/supabase/pull/46416), PR [#45359](https://github.com/supabase/supabase/pull/45359)
- Updated the logs and analytics [how-to guide](https://supabase.com/docs/reference/self-hosting-analytics/introduction) - PR [#46452](https://github.com/supabase/supabase/pull/46452)

### Utils
- Added `setup.sh` and `run.sh` to support quick start and easier management of the compose configuration - PR [#45603](https://github.com/supabase/supabase/pull/45603)
- Updated `utils/add-new-auth-keys.sh` and `utils/rotate-new-api-key.sh` to remove the dependency on OpenSSL and Node.js - PR [#45941](https://github.com/supabase/supabase/pull/45941)
- Updated `tests/test-container-logs.sh` to skip checks for `kong`, `analytics` and `vector` when the services are not running - PR [#46099](https://github.com/supabase/supabase/pull/46099)

### API gateway
- Updated Envoy to `v1.38.0` (requires `docker-compose.envoy.yml` update) - [Release](https://github.com/envoyproxy/envoy/releases/tag/v1.38.0)
- Changed Envoy configuration to address a discrepancy in API key checking (requires `volumes/api/envoy` update) - PR [#46023](https://github.com/supabase/supabase/pull/46023)

### Studio
- Updated to `2026.06.03-sha-0bca601`
- ⚠️ Added `ENABLED_FEATURES_LOGS_ALL` to Studio service configuration (requires `docker-compose.yml` update) - PR [#45327](https://github.com/supabase/supabase/pull/45327)
- ⚠️ Added `SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY` to Studio service configuration (requires `docker-compose.yml` update) - PR [#46173](https://github.com/supabase/supabase/pull/46173)
- ⚠️ Added `start_period` to Studio healthcheck for more reliable cold-boot on slower hosts (requires `docker-compose.yml` update) - PR [#45327](https://github.com/supabase/supabase/pull/45327)
- Fixed incorrect connection strings in the connect sheet for self-hosted environments - PR [#46217](https://github.com/supabase/supabase/pull/46217)
- Updated project home and functions page, and added a minimal project settings implementation - PR [#46544](https://github.com/supabase/supabase/pull/46544), PR [#46550](https://github.com/supabase/supabase/pull/46550), PR [#46554](https://github.com/supabase/supabase/pull/46554)

### Auth
- Updated to `v2.189.0` - [Changelog](https://github.com/supabase/auth/blob/master/CHANGELOG.md) | [Release](https://github.com/supabase/auth/releases/tag/v2.189.0)
- ⚠️ Added `GOTRUE_JWT_ISSUER` to Auth service configuration (requires `docker-compose.yml` update) - PR [#46020](https://github.com/supabase/supabase/pull/46020)

### PostgREST
- Updated to `v14.12` - [Changelog](https://github.com/PostgREST/postgrest/blob/main/CHANGELOG.md) | [Release](https://github.com/PostgREST/postgrest/releases/tag/v14.12)

### Realtime
- Updated to `v2.102.3` - [Release](https://github.com/supabase/realtime/releases/tag/v2.102.3)

### Storage
- Updated to `v1.60.4` - [Release](https://github.com/supabase/storage/releases/tag/v1.60.4)

### Postgres Meta
- Updated to `v0.96.6` - [Release](https://github.com/supabase/postgres-meta/releases/tag/v0.96.6)

### Edge Runtime
- Updated to `v1.74.0` - [Release](https://github.com/supabase/edge-runtime/releases/tag/v1.74.0)

### Supavisor
- Updated to `2.9.5` - [Release](https://github.com/supabase/supavisor/releases/tag/v2.9.5)
- Added `POSTGRES_HOST` to Supavisor service configuration (requires `docker-compose.yml` and `volumes/pooler/pooler.exs` update) - PR [#41273](https://github.com/supabase/supabase/pull/41273)

### Analytics (Logflare)
- Updated to `1.43.1` - [Release](https://github.com/Logflare/logflare/releases/tag/v1.43.1)
- ⚠️ Changed default `docker-compose.yml` to no longer include logs & analytics. Read more in Supabase's [changelog](https://github.com/orgs/supabase/discussions/46084) - PR [#45327](https://github.com/supabase/supabase/pull/45327)

---

## 2026-04-27

### Configuration
- ⚠️ Added `docker-compose.envoy.yml` and `volumes/api/envoy`. See also the API gateway updates below - PR [#43838](https://github.com/supabase/supabase/pull/43838)
- ⚠️ Changed Studio healthcheck and some other configuration for better compatibility with Podman (requires `docker-compose.yml` update) - PR [#44754](https://github.com/supabase/supabase/pull/44754)
- ⚠️ Changed Studio configuration to bind to all IPv4 interfaces only (requires `docker-compose.yml` update) - PR [#44772](https://github.com/supabase/supabase/pull/44772)

### Documentation
- Added a new [how-to](https://supabase.com/docs/guides/self-hosting/remove-superuser-access) describing how to switch from `supabase_admin` to `postgres` role for Studio - PR [#42975](https://github.com/supabase/supabase/pull/42975) (via [@singh-inder](https://github.com/singh-inder/))
- Added a new [how-to](https://github.com/supabase/supabase/pull/45152) for configuring Envoy as the new API gateway - PR [#45152](https://github.com/supabase/supabase/pull/45152)
- Updated the main [setup guide](https://supabase.com/docs/guides/self-hosting/docker) and the how-tos to reflect the state of the self-hosted Supabase configuration - PR [#45011](https://github.com/supabase/supabase/pull/45011)

### Utils
- ⚠️ Added `utils/reassign-owner.sh` to update database objects. Read more in the "[Remove superuser access](https://supabase.com/docs/guides/self-hosting/remove-superuser-access)" how-to guide - PR [#42975](https://github.com/supabase/supabase/pull/42975)
- ⚠️ Changed `utils/add-new-auth-keys.sh` to also update `docker-compose.yml` - PR [#45056](https://github.com/supabase/supabase/pull/45056)

### API gateway
- ⚠️ Added Envoy as the new optional API gateway (requires `docker-compose.envoy.yml`, `volumes/api/envoy`, and `volumes/logs/vector.yml` update) - PR [#43838](https://github.com/supabase/supabase/pull/43838) (via [@luizfelmach](https://github.com/luizfelmach/))

### Studio
- Updated to `2026.04.27-sha-5f60601`
- ⚠️ Added 4 new lints to the Security Advisor. Read more about lint rules 0026 - 0029 in the [Performance and Security Advisors](https://supabase.com/docs/guides/database/database-advisors?queryGroups=lint&lint=0026_pg_graphql_anon_table_exposed) section of the Supabase documentation - PR [#45253](https://github.com/supabase/supabase/pull/45253), PR [#45260](https://github.com/supabase/supabase/pull/45260)
---

## 2026-04-08

### Documentation
- Added new how-to guides for configuring [custom email templates](https://supabase.com/docs/guides/self-hosting/custom-email-templates), setting up [SAML SSO](https://supabase.com/docs/guides/self-hosting/self-hosted-saml-sso), and [using Postgres 17](https://supabase.com/docs/guides/self-hosting/postgres-upgrade-17) - PR [#42832](https://github.com/supabase/supabase/pull/42832), PR [#43386](https://github.com/supabase/supabase/pull/43386), PR [#44147](https://github.com/supabase/supabase/pull/44147)

### Utils
- ⚠️ Added `utils/upgrade-pg17.sh`. Read more in the "[Upgrade to Postgres 17](https://supabase.com/docs/guides/self-hosting/postgres-upgrade-17)" how-to guide - PR [#44147](https://github.com/supabase/supabase/pull/44147)

### API gateway
- ⚠️ Added configuration for SAML SSO (requires `.env`, `docker-compose.yml` and `volumes/api/kong.yml` update) - PR [#43385](https://github.com/supabase/supabase/pull/43385) (via [@luizfelmach](https://github.com/luizfelmach/))

### Studio
- Updated to `2026.04.08-sha-205cbe7`

### PostgREST
- Updated to `v14.8` - [Changelog](https://github.com/PostgREST/postgrest/blob/main/CHANGELOG.md) | [Release](https://github.com/PostgREST/postgrest/releases/tag/v14.8)

### Storage
- Updated to `v1.48.26` - [Release](https://github.com/supabase/storage/releases/tag/v1.48.26)

### imgproxy
- Changed `IMGPROXY_ENABLE_WEBP_DETECTION` environment variable to `IMGPROXY_AUTO_WEBP` (requires `.env` and `docker-compose.yml` update) - PR [#43919](https://github.com/supabase/supabase/pull/43919)

### Postgres Meta
- Updated to `v0.96.3` - [Release](https://github.com/supabase/postgres-meta/releases/tag/v0.96.3)

### Analytics (Logflare)
- Updated to `1.36.1` - [Release](https://github.com/Logflare/logflare/releases/tag/v1.36.1)

### Postgres
- ⚠️ Added `docker-compose.pg17.yml` override - PR [#44147](https://github.com/supabase/supabase/pull/44147)
- ⚠️ Added `utils/upgrade-pg17.sh` - PR [#44147](https://github.com/supabase/supabase/pull/44147)
- ⚠️ Added [documentation](https://supabase.com/docs/guides/self-hosting/postgres-upgrade-17) explaining the upgrade to Postgres 17

---

## 2026-03-16

⚠️ **Note:** This update includes **important changes**. Please check the details below. The following configuration files have been added/updated: `utils/add-new-auth-keys.sh`, `utils/rotate-new-api-keys.sh`, `docker-compose.yml`, `.env.example`, `docker-compose.s3.yml`, `docker-compose.rustfs.yml`, `volumes/api/kong.yml`, `volumes/api/kong-entrypoint.sh`, `docker-compose.caddy.yml`, `docker-compose.nginx.yml`, `volumes/functions/main/index.ts`, and `volumes/proxy`.

### Configuration
- ⚠️ Added scripts and templates to support the new API key format (`sb_` API keys) and the new asymmetric authentication. Check the [how-to guide](https://supabase.com/docs/guides/self-hosting/self-hosted-auth-keys) for detailed instructions - PR [#43554](https://github.com/supabase/supabase/pull/43554)
- Added optional proxy configuration for Caddy and nginx. Read the [how-to guide](https://supabase.com/docs/guides/self-hosting/self-hosted-proxy-https) to learn more - PR [#43291](https://github.com/supabase/supabase/pull/43291)

### Documentation
- Added several new how-to guides to the self-hosted Supabase [documentation](https://supabase.com/docs/guides/self-hosting) - PR [#42745](https://github.com/supabase/supabase/pull/42745), PR [#42953](https://github.com/supabase/supabase/pull/42953), PR [#43177](https://github.com/supabase/supabase/pull/43177), PR [#43286](https://github.com/supabase/supabase/pull/43286), PR [#43293](https://github.com/supabase/supabase/pull/43293)

### Utils and tests
- Added `utils/add-new-auth-keys.sh` and `utils/rotate-new-api-keys.sh` - PR [#43554](https://github.com/supabase/supabase/pull/43554)
- Added `tests/` with 100+ test cases - PR [#43573](https://github.com/supabase/supabase/pull/43573)

### Studio
- Updated to `2026.03.16-sha-5528817`
- ⚠️ Added the link to the Data API page in Integrations - PR [#43268](https://github.com/supabase/supabase/pull/43268)
- ⚠️ Added `PGRST_DB_SCHEMAS`, `PGRST_DB_EXTRA_SEARCH_PATH`, and `PGRST_DB_MAX_ROWS` to Studio configuration (requires `docker-compose.yml` update) - PR [#43268](https://github.com/supabase/supabase/pull/43268)

### MCP Server
- Updated to `v0.7.0` - [Release](https://github.com/supabase/mcp/releases/tag/v0.7.0)

### API gateway
- ⚠️ Updated Kong to `3.9.1` - PR [#43554](https://github.com/supabase/supabase/pull/43554)

### PostgREST
- Updated to `v14.6` - [Changelog](https://github.com/PostgREST/postgrest/blob/main/CHANGELOG.md) | [Release](https://github.com/PostgREST/postgrest/releases/tag/v14.6)

### Realtime
- ⚠️ Added **mandatory** `METRICS_JWT_SECRET` environment variable (requires `docker-compose.s3.yml` update) - PR [realtime#1729](https://github.com/supabase/realtime/pull/1729)

### Storage
- Updated to `v1.44.2` - [Release](https://github.com/supabase/storage/releases/tag/v1.44.2)
- ⚠️ Added `STORAGE_PUBLIC_URL` environment variable to simplify proxy configuration (requires `docker-compose.s3.yml` update) - PR [storage#900](https://github.com/supabase/storage/pull/900)
- ⚠️ Added RustFS as an optional S3 backend - PR [#42935](https://github.com/supabase/supabase/pull/42935)
- ⚠️ Changed Docker Compose configuration for S3 backends to use named volumes - PR [#43815](https://github.com/supabase/supabase/pull/43815)

### Edge Runtime
- Updated to `v1.71.2` - [Release](https://github.com/supabase/edge-runtime/releases/tag/v1.71.2)
- ⚠️ Added `SUPABASE_PUBLISHABLE_KEYS`, `SUPABASE_SECRET_KEYS`, and `SUPABASE_PUBLIC_URL` environment variables (requires `docker-compose.yml` update)
- ⚠️ Added an option for a "hybrid" JWT verification following the addition of the new API keys and the new asymmetric authentication (requires `volumes/functions/main/index.ts` update) - PR [#42130](https://github.com/supabase/supabase/pull/42130)
- ⚠️ Added optional rate limiter - PR [edge-runtime#670](https://github.com/supabase/edge-runtime/pull/670)

---

## 2026-02-18

### Storage
- Changed MinIO image to use Chainguard [minio](https://images.chainguard.dev/directory/image/minio/overview) and [minio-client](https://images.chainguard.dev/directory/image/minio-client/overview) (requires `docker-compose.s3.yml` update) - PR [#42942](https://github.com/supabase/supabase/pull/42942)
- Updated Storage image version to `v1.37.8` in `docker-compose.s3.yml`
- Removed `imgproxy` service from `docker-compose.s3.yml` to minimize redundancy - PR [#42942](https://github.com/supabase/supabase/pull/42942)
- Fixed inconsistent `storage` service entry ordering in `docker-compose.yml` and `docker-compose.s3.yml` to improve diff readability - PR [#42942](https://github.com/supabase/supabase/pull/42942)

### Edge Runtime
- Added a `deno-cache` named volume to avoid re-downloading dependencies (requires `docker-compose.yml` and `volumes/functions/*` update) - PR [#40822](https://github.com/supabase/supabase/pull/40822)

---

## 2026-02-16

⚠️ **Note:** This update includes several breaking changes, including a security fix for Analytics. Please check the details below. The following configuration files have been updated: `docker-compose.yml`, `.env.example`, `docker-compose.s3.yml`, `volumes/api/kong.yml`, and `volumes/logs/vector.yml`.

### Studio
- Updated to `2026.02.16-sha-26c615c`
- Added Edge Functions management UI (requires `docker-compose.yml` update) - PR [#40690](https://github.com/supabase/supabase/pull/40690), PR [#42322](https://github.com/supabase/supabase/pull/42322), PR [#42349](https://github.com/supabase/supabase/pull/42349), PR [#42350](https://github.com/supabase/supabase/pull/42350)

### MCP Server
- Updated to `v0.6.3` - [Release](https://github.com/supabase/mcp/releases/tag/v0.6.3)

### Auth
- Updated to `v2.186.0` - [Changelog](https://github.com/supabase/auth/blob/master/CHANGELOG.md) | [Release](https://github.com/supabase/auth/releases/tag/v2.186.0)

### PostgREST
- Updated to `v14.5` - [Changelog](https://github.com/PostgREST/postgrest/blob/main/CHANGELOG.md) | [Release](https://github.com/PostgREST/postgrest/releases/tag/v14.5)

### Realtime
- Updated to `v2.76.5` - [Release](https://github.com/supabase/realtime/releases/tag/v2.76.5)

### Storage
- Updated to `v1.37.8` - [Release](https://github.com/supabase/storage/releases/tag/v1.37.8)
- ⚠️ Changed environment variable configuration for Storage (requires `docker-compose.yml`, `.env.example` and `.env` update) - PR [#37185](https://github.com/supabase/supabase/pull/37185), PR [#42862](https://github.com/supabase/supabase/pull/42862)
- ⚠️ Added **default** configuration to access buckets via `/storage/v1/s3` endpoint (requires `docker-compose.yml` and `.env` update) - PR [#37185](https://github.com/supabase/supabase/pull/37185)
- ⚠️ Changed MinIO configuration for the S3 backend (requires `docker-compose.s3.yml` and `.env` update) - PR [#37185](https://github.com/supabase/supabase/pull/37185)

### Edge Runtime
- Updated to `v1.70.3` - [Release](https://github.com/supabase/edge-runtime/releases/tag/v1.70.3)

### Analytics (Logflare)
- Updated to `1.31.2` - [Release](https://github.com/Logflare/logflare/releases/tag/v1.31.2)
- ⚠️ Changed default configuration to disable Logflare on `0.0.0.0:4000` to prevent access to `/dashboard` (requires `docker-compose.yml` update). Read more in the "Production Recommendations" section of Logflare [documentation](https://supabase.com/docs/reference/self-hosting-analytics/introduction) - PR [#42857](https://github.com/supabase/supabase/pull/42857)
- ⚠️ Changed Kong routes to not include `/analytics/v1` by default (requires `/volumes/api/kong.yml` update) - PR [#42857](https://github.com/supabase/supabase/pull/42857)

### Vector
- Updated to `0.53.0-alpine` - [Changelog](https://vector.dev/releases/0.53.0/) | [Release](https://github.com/vectordotdev/vector/releases/tag/v0.53.0)
- ⚠️ Major version jump from `0.28.1` (requires `volumes/logs/vector.yml` update) - PR [#42525](https://github.com/supabase/supabase/pull/42525)
- ⚠️ Changed Postgres sink configuration to bypass Kong (requires `volumes/logs/vector.yml` update) - PR [#42857](https://github.com/supabase/supabase/pull/42857)
- ⚠️ Changed retry settings for all sinks to increase timeouts (requires `volumes/logs/vector.yml` update) - PR [#42857](https://github.com/supabase/supabase/pull/42857)

---

## 2026-02-05

### Storage
- Updated to `v1.37.1` - [Release](https://github.com/supabase/storage/releases/tag/v1.37.1)
- Fixed an issue with Storage not starting because of an issue with migrations - PR [storage#845](https://github.com/supabase/storage/pull/845)

---

## 2026-01-27

### Studio
- Updated to `2026.01.27-sha-6aa59ff`
- Added SQL snippets (requires `docker-compose.yml` update) - PR [#41112](https://github.com/supabase/supabase/pull/41112), PR [#41557](https://github.com/supabase/supabase/pull/41557), discussion [#42031](https://github.com/orgs/supabase/discussions/42031)
- Fixed type generator - PR [#40481](https://github.com/supabase/supabase/pull/40481)
- Fixed minor UI discrepancies - PR [#40579](https://github.com/supabase/supabase/pull/40579), PR [#41936](https://github.com/supabase/supabase/pull/41936), PR [#41970](https://github.com/supabase/supabase/pull/41970), PR [#41971](https://github.com/supabase/supabase/pull/41971), PR [#41972](https://github.com/supabase/supabase/pull/41972), PR [#42015](https://github.com/supabase/supabase/pull/42015)

### Auth
- Updated to `v2.185.0` - [Changelog](https://github.com/supabase/auth/blob/master/CHANGELOG.md) | [Release](https://github.com/supabase/auth/releases/tag/v2.185.0)
- ⚠️ Fixed security-related issues

### PostgREST
- Updated to `v14.3` - [Changelog](https://github.com/PostgREST/postgrest/blob/main/CHANGELOG.md) | [Release](https://github.com/PostgREST/postgrest/releases/tag/v14.3)

### Realtime
- Updated to `v2.72.0` - [Release](https://github.com/supabase/realtime/releases/tag/v2.72.0)
- Changed healthchecks logging to off by default (requires `docker-compose.yml` update) - PR [realtime#1677](https://github.com/supabase/realtime/pull/1677), PR [#42156](https://github.com/supabase/supabase/pull/42156)
- Changed logging configuration and healthcheck frequency to reduce log volume (requires `docker-compose.yml` update) - PR [#42112](https://github.com/supabase/supabase/pull/42112)

### Storage
- Updated to `v1.33.5` - [Release](https://github.com/supabase/storage/releases/tag/v1.33.5)

### imgproxy
- Updated to `v3.30.1` - [Changelog](https://github.com/imgproxy/imgproxy/blob/master/CHANGELOG.md) | [Release](https://github.com/imgproxy/imgproxy/releases/tag/v3.30.1)

### Postgres Meta
- Updated to `v0.95.2` - [Release](https://github.com/supabase/postgres-meta/releases/tag/v0.95.2)

### Edge Runtime
- Updated to `v1.70.0` - [Release](https://github.com/supabase/edge-runtime/releases/tag/v1.70.0)

### Analytics (Logflare)
- Updated to `1.30.3` - [Release](https://github.com/Logflare/logflare/releases/tag/v1.30.3)

### Postgres
- No image update
- Fixed Postgres logging configuration (requires `volumes/logs/vector.yml` update) - PR [#41800](https://github.com/supabase/supabase/pull/41800)

---

## 2025-12-18

### Documentation
- Updated self-hosting installation and configuration guide - PR [#40901](https://github.com/supabase/supabase/pull/40901), PR [#41438](https://github.com/supabase/supabase/pull/41438)

### Utils
- Added `utils/generate-keys.sh` - PR [#41363](https://github.com/supabase/supabase/pull/41363)
- Added `utils/db-passwd.sh` - PR [#41432](https://github.com/supabase/supabase/pull/41432)
- Changed `reset.sh` to POSIX and added more checks - PR [#41361](https://github.com/supabase/supabase/pull/41361)

### Studio
- Updated to `2025.12.17-sha-43f4f7f`
- ⚠️ Fixed additional issues related to [React2Shell](https://vercel.com/kb/bulletin/react2shell)
- Fixed an issue with the Users page not being updated on changes - PR [#41254](https://github.com/supabase/supabase/pull/41254)

### MCP Server
- Updated to `v0.5.10` - [Release](https://github.com/supabase/mcp/releases/tag/v0.5.10)

### Auth
- Updated to `v2.184.0` - [Changelog](https://github.com/supabase/auth/blob/master/CHANGELOG.md) | [Release](https://github.com/supabase/auth/releases/tag/v2.184.0)

### Postgres Meta
- Updated to `v0.95.1` - [Release](https://github.com/supabase/postgres-meta/releases/tag/v0.95.1)

### Analytics (Logflare)
- Updated to `1.27.0` - [Release](https://github.com/Logflare/logflare/releases/tag/v1.27.0)
- Fixed multiple issues, including a race condition

---

## 2025-12-10

### Studio
- Updated to `2025.12.09-sha-434634f`
- ⚠️ Fixed security issues related to [React2Shell](https://vercel.com/kb/bulletin/react2shell)

### MCP Server
- Updated to `v0.5.9` - [Release](https://github.com/supabase/mcp/releases/tag/v0.5.9)
- ⚠️ Changed MCP tool `get_anon_key` to `get_publishable_keys`

### PostgREST
- Updated to `v14.1` - [Changelog](https://github.com/PostgREST/postgrest/blob/main/CHANGELOG.md) | [Release](https://github.com/PostgREST/postgrest/releases/tag/v14.1)
- ⚠️ **Major upgrade from v13.x to v14.x** - please report any unexpected behavior

### Realtime
- Updated to `v2.68.0` - [Release](https://github.com/supabase/realtime/releases/tag/v2.68.0)

### Storage
- Updated to `v1.33.0` - [Release](https://github.com/supabase/storage/releases/tag/v1.33.0)

### Edge Runtime
- Updated to `v1.69.28` - [Release](https://github.com/supabase/edge-runtime/releases/tag/v1.69.28)

### Analytics (Logflare)
- Updated to `1.26.25` - [Release](https://github.com/Logflare/logflare/releases/tag/v1.26.25)

---

## 2025-12-08

### Realtime
- No image update
- Changed boolean values to strings in Docker Compose for better compatibility with Podman - PR [#40994](https://github.com/supabase/supabase/pull/40994), also PR [realtime#1614](https://github.com/supabase/realtime/pull/1614)
- Changed healthcheck in Docker Compose for better compatibility with Podman - PR [#41159](https://github.com/supabase/supabase/pull/41159)

---

## 2025-11-26

### Studio
- Updated to `2025.11.26-sha-8f096b5`
- Fixed MCP `get_advisors` tool - PR [#40783](https://github.com/supabase/supabase/pull/40783)
- Fixed AI Assistant request schema - PR [#40830](https://github.com/supabase/supabase/pull/40830)
- Fixed log drains page - PR [#40835](https://github.com/supabase/supabase/pull/40835)

### Realtime
- Updated to `v2.65.3` - [Release](https://github.com/supabase/realtime/releases/tag/v2.65.3)

### Analytics (Logflare)
- Updated to `1.26.13` - [Release](https://github.com/Logflare/logflare/releases/tag/v1.26.13)
- Fixed crashdump when `POSTGRES_BACKEND_URL` is malformed - PR [logflare#2954](https://github.com/Logflare/logflare/pull/2954)

---

## 2025-11-25

### Studio
- Updated to `2025.11.24-sha-d990ae8` - [Dashboard updates](https://github.com/orgs/supabase/discussions/40734)
- Fixed Queues configuration UI and added [documentation for exposed queue schema](https://supabase.com/docs/guides/queues/expose-self-hosted-queues) - PR [#40078](https://github.com/supabase/supabase/pull/40078)
- Fixed parameterized SQL queries in MCP tools - PR [#40499](https://github.com/supabase/supabase/pull/40499)
- Fixed Studio showing paid options for log drains - PR [#40510](https://github.com/supabase/supabase/pull/40510)
- Fixed AI Assistant authentication - PR [#40654](https://github.com/supabase/supabase/pull/40654)

### Auth
- Updated to `v2.183.0` - [Changelog](https://github.com/supabase/auth/blob/master/CHANGELOG.md) | [Release](https://github.com/supabase/auth/releases/tag/v2.183.0)

### Realtime
- Updated to `v2.65.2` - [Release](https://github.com/supabase/realtime/releases/tag/v2.65.2)
- Fixed handling of boolean configuration options - PR [realtime#1614](https://github.com/supabase/realtime/pull/1614)

### Storage
- Updated to `v1.32.0` - [Release](https://github.com/supabase/storage/releases/tag/v1.32.0)

### Edge Runtime
- Updated to `v1.69.25` - [Release](https://github.com/supabase/edge-runtime/releases/tag/v1.69.25)

### Analytics (Logflare)
- Updated to `1.26.12` - [Release](https://github.com/Logflare/logflare/releases/tag/v1.26.12)
- Fixed Auth logs query - PR [logflare#2936](https://github.com/Logflare/logflare/pull/2936)
- Fixed build configuration to prevent crashes with "Illegal instruction (core dumped)" - PR [logflare#2942](https://github.com/Logflare/logflare/pull/2942)

---

## 2025-11-17

### Storage
- No image update
- Fixed resumable uploads for files larger than 6MB (requires `docker-compose.yml` update) - PR [#40500](https://github.com/supabase/supabase/pull/40500)

---

## 2025-11-12

### Studio
- Updated to `2025.11.10-sha-5291fe3` - [Dashboard updates](https://github.com/orgs/supabase/discussions/40083)
- Added log drains - PR [#28297](https://github.com/supabase/supabase/pull/28297)
- Fixed Studio using `postgres` role instead of `supabase_admin` - PR [#39946](https://github.com/supabase/supabase/pull/39946)

### Auth
- Updated to `v2.182.1` - [Changelog](https://github.com/supabase/auth/blob/master/CHANGELOG.md#21821-2025-11-05) | [Release](https://github.com/supabase/auth/releases/tag/v2.182.1)

### Realtime
- Updated to `v2.63.0` - [Release](https://github.com/supabase/realtime/releases/tag/v2.63.0)

### Storage
- Updated to `v1.29.0` - [Release](https://github.com/supabase/storage/releases/tag/v1.29.0)

### Edge Runtime
- Updated to `v1.69.23` - [Release](https://github.com/supabase/edge-runtime/releases/tag/v1.69.23)

### Supavisor
- Updated to `2.7.4` - [Release](https://github.com/supabase/supavisor/releases/tag/v2.7.4)

---

## 2025-11-05

### Studio
- No image update
- Fixed Studio failing to connect to Postgres with non-default settings (requires `docker-compose.yml` update) - PR [#40169](https://github.com/supabase/supabase/pull/40169)

### Realtime
- No image update
- Fixed realtime logs not showing in Studio (requires `volumes/logs/vector.yml` update) - PR [#39963](https://github.com/supabase/supabase/pull/39963)

---

## 2025-10-28

### Studio
- Updated to `2025.10.27-sha-85b84e0` - [Dashboard updates](https://github.com/orgs/supabase/discussions/40083)
- Fixed broken authentication when uploading files to Storage - PR [#39829](https://github.com/supabase/supabase/pull/39829)

### Realtime
- Updated to `v2.57.2` - [Release](https://github.com/supabase/realtime/releases/tag/v2.57.2)

### Storage
- Updated to `v1.28.2` - [Release](https://github.com/supabase/storage/releases/tag/v1.28.2)

### Postgres Meta
- Updated to `v0.93.1` - [Release](https://github.com/supabase/postgres-meta/releases/tag/v0.93.1)

### Edge Runtime
- Updated to `v1.69.15` - [Release](https://github.com/supabase/edge-runtime/releases/tag/v1.69.15)

---

## 2025-10-27

### Studio
- No image update
- Added Kong configuration for MCP server routes (requires `volumes/api/kong.yml` update) - PR [#39849](https://github.com/supabase/supabase/pull/39849)
- Added [documentation page](https://supabase.com/docs/guides/self-hosting/enable-mcp) for MCP server configuration - PR [#39952](https://github.com/supabase/supabase/pull/39952)

---

## 2025-10-21

### Studio
- Updated to `2025.10.20-sha-5005fc6` - [Dashboard updates](https://github.com/orgs/supabase/discussions/39709)
- Fixed issues with Edge Functions and cron logs not being visible in Studio - PR [#39388](https://github.com/supabase/supabase/pull/39388), PR [#39704](https://github.com/supabase/supabase/pull/39704), PR [#39711](https://github.com/supabase/supabase/pull/39711)

### Realtime
- Updated to `v2.56.0` - [Release](https://github.com/supabase/realtime/releases/tag/v2.56.0)

### Storage
- Updated to `v1.28.1` - [Release](https://github.com/supabase/storage/releases/tag/v1.28.1)

### Postgres Meta
- Updated to `v0.93.0` - [Release](https://github.com/supabase/postgres-meta/releases/tag/v0.93.0)

### Edge Runtime
- Updated to `v1.69.14` - [Release](https://github.com/supabase/edge-runtime/releases/tag/v1.69.14)

### Supavisor
- Updated to `2.7.3` - [Release](https://github.com/supabase/supavisor/releases/tag/v2.7.3)

---

## 2025-10-13

### Analytics (Logflare)
- Updated to `1.22.6` - [Release](https://github.com/Logflare/logflare/releases/tag/v1.22.6)

---

## 2025-10-08

### Studio
- Updated to `2025.10.01-sha-8460121` - [Dashboard updates](https://github.com/orgs/supabase/discussions/39709)
- Added "local" remote MCP server - PR [#38797](https://github.com/supabase/supabase/pull/38797), PR [#39041](https://github.com/supabase/supabase/pull/39041)
- ⚠️ Changed Studio connection method to `postgres-meta` - affects non-standard database port configurations

### Auth
- Updated to `v2.180.0` - [Release](https://github.com/supabase/auth/releases/tag/v2.180.0)

### PostgREST
- Updated to `v13.0.7` - [Release](https://github.com/PostgREST/postgrest/releases/tag/v13.0.7) | [Changelog](https://github.com/PostgREST/postgrest/blob/main/CHANGELOG.md)

### Realtime
- Updated to `v2.51.11` - [Release](https://github.com/supabase/realtime/releases/tag/v2.51.11)

### Storage
- Updated to `v1.28.0` - [Release](https://github.com/supabase/storage/releases/tag/v1.28.0)

### Postgres Meta
- Updated to `v0.91.6` - [Release](https://github.com/supabase/postgres-meta/releases/tag/v0.91.6)

### Analytics (Logflare)
- Updated to `1.22.4` - [Release](https://github.com/Logflare/logflare/releases/tag/v1.22.4)

### Postgres
- Updated to `15.8.1.085` - [Release](https://github.com/supabase/postgres/releases/tag/15.8.1.085)

### Supavisor
- Updated to `2.7.0` - [Release](https://github.com/supabase/supavisor/releases/tag/v2.7.0)

---
