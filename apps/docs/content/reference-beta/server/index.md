---
title: Server
package: '@supabase/server'
repo: https://github.com/supabase/server
icon: reference-javascript
description: Authenticate requests in server-side JavaScript environments.
code_lang: ts
category_order: [Middleware, Primitives]
type_links:
  Request:
    href: https://developer.mozilla.org/en-US/docs/Web/API/Request
    summary: An HTTP request from the Fetch API.
  Response:
    href: https://developer.mozilla.org/en-US/docs/Web/API/Response
    summary: An HTTP response from the Fetch API.
  URL:
    href: https://developer.mozilla.org/en-US/docs/Web/API/URL
    summary: A parsed URL, with a property for each part.
type_summaries:
  'string | string[]': one or more strings
---

`@supabase/server` is a framework-agnostic library for authenticating requests in server-side JavaScript environments. It verifies JWTs, resolves Supabase API keys, and creates pre-configured Supabase clients — exposing everything through a single `SupabaseContext` that is identical regardless of which adapter or primitive produced it.

Adapters for Hono, H3, Elysia, and NestJS are included. You can also compose the lower-level primitives directly for custom frameworks or edge runtimes.

Not sure this is the right package? See [which package to use](/docs/guides/auth/choosing-a-server-package) — for cookie-based sessions in SSR frameworks, use [`@supabase/ssr`](/docs/guides/auth/server-side) instead.

## Installing

### Install as a package

Install `@supabase/server` via your package manager.

<Tabs size="small" type="underlined" defaultActiveId="npm" queryGroup="platform">
<TabPanel id="npm" label="npm">

```sh Terminal
npm install @supabase/server
```

</TabPanel>
<TabPanel id="yarn" label="Yarn">

```sh Terminal
yarn add @supabase/server
```

</TabPanel>
<TabPanel id="pnpm" label="pnpm">

```sh Terminal
pnpm add @supabase/server
```

</TabPanel>
</Tabs>

### Use via JSR (Deno / Bun)

`@supabase/server` is also published to [JSR](https://jsr.io/@supabase/server) for Deno and Bun environments.

<Tabs size="small" type="underlined" defaultActiveId="deno" queryGroup="platform">
<TabPanel id="deno" label="Deno">

```sh Terminal
deno add jsr:@supabase/server
```

</TabPanel>
<TabPanel id="bun" label="Bun">

```sh Terminal
bunx jsr add @supabase/server
```

</TabPanel>
</Tabs>

### Optional peer dependencies on Deno

Some entry points rely on optional peer dependencies. `@supabase/server/middleware/postgres` and `@supabase/server/middleware/postgres-admin` need `pg`. Deno resolves an optional peer only when your own code imports it. A pin in `deno.json` alone is not enough: `deno check` passes and the function fails at startup with `Could not find package 'pg'`.

Add a bare import once, at the top of your entry module — no separate `deno add npm:pg` or `package.json` entry is needed. `deno info` lists `npm:/pg@...` once the package is in the module graph.

Deno 2.9 and later apply a minimum dependency age to npm packages. To use a release published the same day, pass `--minimum-dependency-age 0` to `deno check`.

```ts name=index.ts
import 'pg'

import { withPostgresClient } from '@supabase/server/middleware/postgres'
```

```sh Terminal
deno info index.ts | grep "npm:/pg@"
```

## Usage examples

Each example is a Fetch handler. Deno, Bun, and Supabase Edge Functions run the `export default { fetch }` shape as is. Cloudflare Workers also need the `nodejs_compat` flag or the `env` option, so `withSupabase` can read your project's URL and keys. On Node, use an adapter or the primitives with your framework.

### Protect an endpoint with a user JWT

`withSupabase` wraps your handler. With `auth: 'user'`, it checks the caller's JWT before your handler runs. A request without valid credentials gets a JSON error response, and your handler never runs.

`withSupabase` also answers every `OPTIONS` request with `204` and adds CORS headers to every response. Set `cors: 'disabled'` when your framework handles CORS.

`ctx.supabase` is scoped to the caller, so Row Level Security policies apply. `ctx.supabaseAdmin` bypasses RLS. Use it only for work that needs full database access.

```ts
import { withSupabase } from '@supabase/server'

export default {
  fetch: withSupabase({ auth: 'user' }, async (_req, ctx) => {
    const { data } = await ctx.supabase.from('todos').select()
    return Response.json(data)
  }),
}
```

### Serve a public endpoint

`auth: 'none'` lets every request through. `ctx.userClaims` is `null`, and `ctx.supabase` runs as an anonymous client.

Supabase Edge Functions check for a valid JWT on every request by default. For a function that uses `auth: 'none'`, `auth: 'publishable'`, or `auth: 'secret'`, turn that check off in `supabase/config.toml`. The `auth` setting on `withSupabase` then decides who gets in.

```ts
import { withSupabase } from '@supabase/server'

export default {
  fetch: withSupabase({ auth: 'none' }, async () => {
    return Response.json({ status: 'ok', time: new Date().toISOString() })
  }),
}
```

```toml name=supabase/config.toml
[functions.my-function]
verify_jwt = false
```

### Build the context yourself

`createSupabaseContext` runs the same auth checks as `withSupabase` but returns `{ data, error }` instead of a response. Use it inside a framework route handler, or anywhere you want to shape the error response yourself.

On success, `data` is the same `SupabaseContext` that `withSupabase` passes to your handler. On failure, `error.status` holds the HTTP status to send. `createSupabaseContext` does not handle CORS.

```ts
import { createSupabaseContext } from '@supabase/server'

export default {
  fetch: async (req: Request) => {
    const { data: ctx, error } = await createSupabaseContext(req, { auth: 'user' })
    if (error) {
      return Response.json(error.toJSON(), { status: error.status })
    }

    const { data } = await ctx.supabase.from('todos').select()
    return Response.json(data)
  },
}
```

## Frameworks

`@supabase/server` middleware runs inside Hono, H3, Elysia, NestJS, and TanStack Start through a bridge: one file you copy into your project. The bridge runs a `@supabase/middleware` entry array in the framework's own middleware slot. Your route handlers then read `supabase`, `jwtClaims`, and any other key the entries contribute from the place your framework keeps per-request state.

The framework adapters (`@supabase/server/adapters/*`) predate the middleware engine. They are deprecated and will be removed on December 1, 2026. The bridges on this page replace them. If you use an adapter today, read [Moving off the adapters](/docs/reference-beta/server#moving-off-the-adapters) before you change anything. One step in that migration can open an endpoint up without an error.

<Admonition type="note" title="Versions">

The bridges need `@supabase/server` 1.6.0 or later and Node 22 or later. `withRequiredClaims` shipped in 1.5.1 and the entry form of `withSupabase` in 1.6.0. Releases before 1.5.1 have no `/middleware/*` exports.

The bridge file imports `@supabase/middleware`, so add it to your project as a direct dependency. `@supabase/server` depends on it, but a strict package manager such as pnpm does not let your code import a transitive dependency.

</Admonition>

### What a bridge gives you

An entry does three jobs. How many of them survive depends on the framework.

- Context. The entries contribute typed keys such as `supabase` and `jwtClaims`, and your handler reads them.
- Short-circuit. An entry can return a `Response`, and your route never runs. That is how `withRequiredClaims` rejects a request.
- Response phase. An entry written as `async function*` can `yield`, see the response on the way out, and rewrite it. `withCors` needs this to stamp headers.

| Framework      | Context | Short-circuit | Response phase | Pattern           |
| -------------- | ------- | ------------- | -------------- | ----------------- |
| Hono           | Yes     | Yes           | Yes            | middleware slot   |
| H3 / Nuxt      | Yes     | Yes           | Yes            | middleware slot   |
| Elysia         | Yes     | Yes           | Yes            | wrap `app.handle` |
| NestJS         | Yes     | Yes           | No             | guard             |
| TanStack Start | Yes     | Yes           | Yes            | middleware slot   |

If you only read `supabase` inside a handler, every row works for you. Ignore the response-phase column.

Each bridge folds the entry array once, when you call it, so entries keep their state across requests. Each bridge also checks the array at compile time. Two entries that contribute the same key, or an entry whose prerequisite is missing, fail to compile at the call site.

A gated group of routes takes `withRequiredClaims()` and a public group takes `withClaims()`. The two cannot share an array, because both contribute `jwtClaims`. Each framework scopes an array to a group of routes in its own way.

| Framework      | One array per route group                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------------------------- |
| Hono           | One sub-app per array, mounted with `app.route()`. A second `app.use()` statement is not enough.              |
| H3 / Nuxt      | `app.use('/path', toH3(entries))` before the routes under that path                                           |
| Elysia         | One Elysia instance per array, each wrapped with `wrapElysia`, behind a fetch handler that dispatches by path |
| NestJS         | `@UseGuards()` on the controller or the handler                                                               |
| TanStack Start | `.middleware([...])` on each server function or server route                                                  |

The bridge files live in the server repository under [`examples/frameworks`](https://github.com/supabase/server/tree/main/examples/frameworks), next to a minimal app for each. Copy the file for your framework as is, comments included. Some lines look redundant and are not. The comments say why.

### Hono

Copy [`hono/supabase-middleware.ts`](https://github.com/supabase/server/blob/main/examples/frameworks/hono/supabase-middleware.ts) into your project. `toHono` returns Hono middleware. Register it with `.use()` in a chain, and the contributed keys type through to `c.var` with no `Env` declaration of your own. Register it before the routes it gates. Hono applies middleware only to routes added after it, so a route added first runs with no gate and no error. `withSupabaseClient<Database>()` threads the generic through, so `c.var.supabase` is a `SupabaseClient<Database>`.

Hono carries the contributed keys through the return value of a chained call. `app.use(...)` on one line and `app.get(...)` on the next typecheck the middleware but leave `c.var` untyped. The gate still runs, so a failing typecheck is the only signal. A second array for other routes goes in its own sub-app, mounted with `app.route()`. Each sub-app chains its own `.use()` into its routes.

One line in the bridge looks redundant: `c.res` is cleared before it is assigned. When a response-phase entry returns a new `Response`, Hono's `res` setter copies the previous response's headers onto it, which reverts any header the entry rewrote. Clearing first makes the assignment final. Keep the line and its comment.

On Cloudflare Workers the bridge seeds the pipeline with `c.env`, so `getEnv` inside the entries reads your bindings.

```ts
import { withSupabaseClient } from '@supabase/server/middleware/client'
import { withRequiredClaims } from '@supabase/server/middleware/required-claims'
import { Hono } from 'hono'

import { toHono } from './lib/supabase-middleware.js'

const app = new Hono()
  .use('*', toHono([withRequiredClaims(), withSupabaseClient()]))
  .get('/todos', async (c) => {
    const { data, error } = await c.var.supabase.from('todos').select()
    if (error) return c.json({ error: error.message }, 500)
    return c.json(data)
  })
  .get('/me', (c) => c.json({ id: c.var.jwtClaims.sub }))

export default { fetch: app.fetch }
```

```ts
import { withClaims } from '@supabase/server/middleware/claims'

const me = new Hono()
  .use('*', toHono([withRequiredClaims(), withSupabaseClient()]))
  .get('/', (c) => c.json({ id: c.var.jwtClaims.sub }))

const feed = new Hono()
  .use('*', toHono([withClaims(), withSupabaseClient()]))
  .get('/', (c) => c.json({ anonymous: c.var.jwtClaims === null }))

const app = new Hono().route('/me', me).route('/feed', feed)
```

### H3 / Nuxt

Copy [`h3/supabase-middleware.ts`](https://github.com/supabase/server/blob/main/examples/frameworks/h3/supabase-middleware.ts) into your project. `toH3` returns H3 middleware. H3 middleware return the response directly, so no workaround is needed.

`event.context` is not generic. Hoist the entry array to a `const` and read the keys through `Contributions<typeof entries>` from `@supabase/middleware`, or wrap that in a small typed accessor of your own.

```ts
import type { Contributions } from '@supabase/middleware'
import { withSupabaseClient } from '@supabase/server/middleware/client'
import { withRequiredClaims } from '@supabase/server/middleware/required-claims'
import { H3 } from 'h3'

import { toH3 } from './lib/supabase-middleware.js'

const entries = [withRequiredClaims(), withSupabaseClient()] as const

const app = new H3()
app.use(toH3(entries))

app.get('/todos', async (event) => {
  const { supabase } = event.context as Contributions<typeof entries>
  const { data, error } = await supabase.from('todos').select()
  if (error) throw error
  return data
})

export default { fetch: app.fetch }
```

### Elysia

Copy [`elysia/supabase-middleware.ts`](https://github.com/supabase/server/blob/main/examples/frameworks/elysia/supabase-middleware.ts) into your project. Elysia's lifecycle hooks run in the request phase only. A `.resolve()` hook has no `next()` and never sees the outgoing response. So `wrapElysia` composes the entries around `app.handle`, and `supabaseCtx()` is a plugin that hands the context back to your routes per request.

`supabaseCtx<typeof entries>()` types the route context. Pass the same tuple type that `wrapElysia` receives. Because the entries wrap the whole app, they apply app-wide. A second array for other routes needs its own Elysia instance, wrapped separately, with a fetch handler in front that dispatches by path to the wrapped apps.

The two functions work only as a pair. If you serve the app without `wrapElysia`, with `app.listen()` or `export default app`, the entries never run and `supabaseCtx()` throws on every route.

```ts
import { withSupabaseClient } from '@supabase/server/middleware/client'
import { withRequiredClaims } from '@supabase/server/middleware/required-claims'
import { Elysia } from 'elysia'

import { supabaseCtx, wrapElysia } from './lib/supabase-middleware.js'

const entries = [withRequiredClaims(), withSupabaseClient()] as const

const app = new Elysia().use(supabaseCtx<typeof entries>()).get('/todos', async (c) => {
  const { data, error } = await c.supabase.from('todos').select()
  if (error) throw error
  return data
})

export default {
  fetch: wrapElysia(entries, (req) => app.handle(req)),
}
```

### NestJS

Copy [`nestjs/supabase.guard.ts`](https://github.com/supabase/server/blob/main/examples/frameworks/nestjs/supabase.guard.ts) into your project. `toNestGuard` returns a guard class. A guard covers context and short-circuit. The response phase is not available: Nest's interceptors receive the controller's return value, not a `Response`, so an entry's `yield` has nothing to act on. `withCors` in the array stamps a short-circuit only: the 401 carries the headers and a successful response does not. A preflight never reaches a guard either. Guards run after routing, and no `OPTIONS` route exists, so the preflight 404s. CORS on Nest is `app.enableCors()`. Leave `withCors` out of the guard's array.

Call `toNestGuard` once and reuse the class on every route, so the pipeline folds once. On a short-circuit the guard copies the entry's headers onto the response, then throws an `HttpException` with the entry's status and its `{ message, code }` body. The bridge builds a Web `Request` from Nest's request with the headers and method. The body is not forwarded. An entry that reads it sees an empty body and runs as if that were the payload, so a signature check or a body audit in the array passes with nothing checked. Put those in Nest middleware. A contribution whose key matches a property Nest's request already has, such as `body` or `query`, throws instead of overwriting it. `Injectable()` is applied as a call, so the file works without a decorator transform. The controller does not. Nest is built on decorators, so running the example needs swc, ts-node, or a build step. Node's built-in type stripping rejects the `@Controller()` line. Nest also answers a `POST` with 201 by default, where the other frameworks answer 200.

```ts
import { Controller, Get, Req, UseGuards } from '@nestjs/common'
import type { Contributions } from '@supabase/middleware'
import { withRequiredClaims } from '@supabase/server/middleware/required-claims'
import { withSupabaseClient } from '@supabase/server/middleware/client'

import { toNestGuard } from './lib/supabase.guard.js'

const entries = [withRequiredClaims(), withSupabaseClient()] as const
const SupabaseGuard = toNestGuard(entries)

@Controller('todos')
export class TodosController {
  @Get()
  @UseGuards(SupabaseGuard)
  async list(@Req() req: Contributions<typeof entries>) {
    const { data, error } = await req.supabase.from('todos').select()
    if (error) throw error
    return data
  }
}
```

### TanStack Start

TanStack Start never had an adapter, so this section is integration guidance. The migration steps below do not apply to it. Copy [`tanstack-start/supabase-middleware.ts`](https://github.com/supabase/server/blob/main/examples/frameworks/tanstack-start/supabase-middleware.ts) into your project. `toTanStackStart` returns a request middleware.

`request` is already a Web `Request`, and `next()` resolves to an object carrying the downstream `Response`, so the fit is close. Two details in the bridge carry the typing. `.server<Contributions<Entries>>` is what types `context` downstream; the generic has no constraint, so leaving it off types the context as `undefined`. And `<const Entries>` keeps the tuple, so every `context.*` read stays typed.

The engine buffers a request body only when it seeds the context itself. The bridge seeds, so it buffers too, and it does so in place. `next()` accepts `context` only, so the bridge cannot hand a different `Request` downstream, and Start gives the route handler the same object the middleware saw. The bridge installs cached readers on that object, and an entry and the handler read the same body.

`createMiddleware({ type: 'request' })` is the right kind here. Its server function may return a `Response`, which is what lets an entry short-circuit, and `createServerFn().middleware([...])` accepts request middleware.

On a server function, Start's fetcher returns any `application/json` body as the call's value without checking the status. It checks `response.ok` only when the body is not JSON. A 401 from `withRequiredClaims()` would resolve the caller's promise with `{ message, code }` where it expects its own result type: the same silent-200 class of failure as the auth trap, one layer further out. So when an entry short-circuits on a server function, the bridge rethrows it as an error carrying `status` and `code`. Server routes get the `Response` back unchanged.

The file that calls `.middleware([...])` ships to the client, so the entry modules it references are client-reachable. Read configuration through `getEnv` per request and keep secrets out of module scope.

Vite's dev server answers CORS on its own. A route with no `withCors` entry works in development and fails once the app is built and served. Compose `withCors` on every route a browser calls, and check the preflight against a production build.

```ts
import { withSupabaseClient } from '@supabase/server/middleware/client'
import { withRequiredClaims } from '@supabase/server/middleware/required-claims'
import { createServerFn } from '@tanstack/react-start'

import { toTanStackStart } from './lib/supabase-middleware.js'

const supabase = toTanStackStart([withRequiredClaims(), withSupabaseClient()])

export const getTodos = createServerFn()
  .middleware([supabase])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from('todos').select()
    if (error) throw error
    return data
  })

export const whoAmI = createServerFn()
  .middleware([supabase])
  .handler(async ({ context }) => ({ id: context.jwtClaims.sub }))
```

### Moving off the adapters

Each adapter solved the same problem in a framework-specific way: build a `SupabaseContext` and stash it where the handler can reach it. That meant a published entry point, a peer dependency range, and a release cycle per framework, all to wrap one call. The engine replaced the model. A middleware is now an entry, a `(handler) => handler` wrapper over the Web `Request` and `Response` pair, and `withSupabaseClient()`, `withSupabaseAdminClient()`, `withRequiredClaims()`, and the rest are ordinary entries you compose. What remains is the bridge, and it belongs in your project, not in a package that has to track your framework's major versions.

The adapters are deprecated. They still work today and will be removed on December 1, 2026. `withSupabase(config, handler)` from `@supabase/server` is not part of this change.

Three changes come with the migration. The first can open an endpoint up.

### The auth trap

<Admonition type="caution" title="Read this before you migrate anything">

The adapters rejected unauthenticated requests. `withClaims()` does not. Migrating an `auth: 'user'` endpoint onto it instead of `withRequiredClaims()` turns a 401 into a silent 200.

</Admonition>

`withSupabase({ auth: 'user' })` verified the caller's token before your handler ran and returned a 401 when it was missing. The entry that looks like its replacement does not.

```ts
// Before: an anonymous request gets 401 and the handler never runs.
app.use('*', withSupabase({ auth: 'user' }))

// After, wrong: an anonymous request gets 200. The handler runs with
// jwtClaims === null and an unauthenticated Supabase client.
app.use('*', toHono([withClaims(), withSupabaseClient()]))

// After, right: the same gate the adapter applied.
app.use('*', toHono([withRequiredClaims(), withSupabaseClient()]))
```

`withClaims()` rejects a token that is present and invalid. A request with no credentials at all is not an error to it. It contributes `jwtClaims: null` and falls through, by design, because many pipelines want an anonymous path. Nothing throws and nothing logs. The endpoint returns 200 with whatever Row Level Security lets the anonymous role see, often an empty array. That reads like a data bug, and it can sit in production for a long time before anyone reads it as an auth bug.

`withRequiredClaims()` from `@supabase/server/middleware/required-claims` is the required-caller counterpart. It verifies against the same project JWKS, rejects before your handler runs, and contributes non-null `jwtClaims`, so gated handlers read `jwtClaims.sub` with no `?.` fallback. The two are mutually exclusive. Both declare the `jwtClaims` key, so composing them is a compile-time conflict, not a fallback.

Which endpoints are affected is written in the adapter config, not in the handler. That is what makes it easy to miss in review.

| Adapter config               | Rejected before           | Replacement                       |
| ---------------------------- | ------------------------- | --------------------------------- |
| `auth: 'user'`, or no config | missing or invalid JWT    | `withRequiredClaims()`            |
| `auth: 'none'`               | nothing                   | nothing; the client entries alone |
| `auth: 'publishable'`        | missing or wrong `apikey` | none. Keep `withSupabase`         |
| `auth: 'secret'`             | missing or wrong `apikey` | none. Keep `withSupabase`         |

A bare `withSupabase()` with no config was `auth: 'user'` and did reject.

No composable gate exists for `publishable` or `secret`. Those endpoints stay on `withSupabase({ auth: 'publishable' })` or `withSupabase({ auth: 'secret' })`, which needs no changes. Hand-rolling a key check is how endpoints get opened up. Two details catch people who try. Those modes read the `apikey` header and never `Authorization`, so a caller sending `Authorization: Bearer <key>` gets a bare 401. And `auth: 'secret:<name>'` also points `supabaseAdmin` at `secretKeys['<name>']`, so that entry has to hold a real Supabase secret key.

`withRequiredClaims` answers with the standard error payload, with the same codes `withSupabase({ auth: 'user' })` returns for the same request.

| Request                                               | Status | `code`                |
| ----------------------------------------------------- | ------ | --------------------- |
| No `Authorization` header                             | 401    | `MISSING_CREDENTIALS` |
| An `sb_*` API key in the `Authorization` slot         | 401    | `UNUSABLE_CREDENTIAL` |
| A token that fails verification                       | 401    | `INVALID_JWT`         |
| A token, but the JWKS could not be fetched            | 500    | `JWKS_FETCH_FAILED`   |
| A token, but no JWKS source and no usable project URL | 500    | `JWKS_NOT_CONFIGURED` |

The adapters emitted none of these. Each rejected in its own framework-native shape. Hono threw an `HTTPException`, which renders as `text/plain` with no `code`. H3 threw an `HTTPError`. Elysia surfaced a `SupabaseError` through your `onError` handler. Only the NestJS adapter threw `HttpException({ message, code }, status)`. A client that branches on the 401 status is fine. A client that parses the body needs rechecking.

Neither entry answers a CORS preflight, and the short-circuits carry no CORS headers. For browser callers, compose `withCors` from `@supabase/middleware/cors` ahead of the gate. CORS is an entry like any other, so a route that composes no entries has no CORS. A public route a browser calls, such as a health check, needs its own array with `withCors` in it. Under `curl` the response is an ordinary 200; only a browser refuses it.

### Keep `withSupabase` where it fits

`withSupabase(config, handler)` still does the verify-then-reject work for you, and it is not deprecated. It wraps a fetch handler rather than composing into a framework chain, so it does not slot into a bridge. If an endpoint is already a plain fetch handler, staying on `withSupabase()` is a legitimate end state. It is also the only way to get the full `SupabaseContext`, `userClaims` and `authMode` included, behind an auth gate.

To compose other entries around it, `withSupabase({ auth: 'user' })` with no handler is a `pipeline` entry placed by position. Entries before it run ahead of the auth gate. Entries after it receive the full `SupabaseContext`. Nesting, as in `withSupabase(config, entry(handler))`, still works. The entry form needs 1.6.0 or later.

```ts
import { pipeline } from '@supabase/middleware'
import { withCors } from '@supabase/middleware/cors'
import { withSupabase } from '@supabase/server'

export default {
  fetch: pipeline(
    [
      withCors({ origin: ['https://app.example.com'] }),
      withSupabase({ auth: 'user', cors: 'disabled' }),
    ],
    async (_req, ctx) => Response.json({ user: ctx.userClaims?.id })
  ),
}
```

`withSupabaseClient()` and `withSupabaseAdminClient()` throw an `EnvError` when configuration is missing, and the bridges do not catch it. The adapters turned it into a clean 500. The two fail at different moments. `withSupabaseClient()` throws from the entry chain, before your handler runs. `withSupabaseAdminClient()` builds lazily and throws on the first `supabaseAdmin` property access, inside your handler. Map both in your framework's error boundary.

### The shape change

Adapters exposed one nested object. The entries contribute flat keys, one per middleware.

```ts
// Before
const { supabase, userClaims } = c.var.supabaseContext

// After
const supabase = c.var.supabase
const jwtClaims = c.var.jwtClaims
```

For `supabase` and `supabaseAdmin` the rewrite is mechanical. For claims it is not. No entry contributes `userClaims`. `withClaims()` and `withRequiredClaims()` both contribute `jwtClaims`, the raw JWT payload, and the field names differ.

| `userClaims` (adapters) | `jwtClaims` (middleware) |
| ----------------------- | ------------------------ |
| `.id`                   | `.sub`                   |
| `.role`                 | `.role`                  |
| `.email`                | `.email`                 |
| `.appMetadata`          | `.app_metadata`          |
| `.userMetadata`         | `.user_metadata`         |

A blanket rename of `userClaims` to `jwtClaims` fails to compile in TypeScript. In plain JavaScript, or behind an `as`, `jwtClaims.id` is `undefined` with no error, and `.id` is usually the value rows get written with. Rewrite each read against the table.

### Step by step

Do the steps in order. The auth inventory comes before any code change, because the step that follows it is the one that can open an endpoint up. Follow the steps yourself, or hand them to a coding agent with the prompt at the end of this page.

### 1. Check your versions

The bridges need `@supabase/server` 1.6.0 or later and Node 22 or later.

Then decide whether you need the response phase: an entry that sees the outgoing response and can rewrite it, which is what CORS and header-stamping middleware do. The table at the top of this page says what survives per framework. If you only read `supabase` inside a handler, you do not need it.

```bash
npm ls @supabase/server   # 1.6.0 or later
node --version            # 22 or later
```

### 2. Inventory every adapter registration

Do this before editing anything. What you need is in the adapter config, not in the handlers, and it stops being visible the moment you start swapping imports.

For each hit, find the `withSupabase(...)` call it feeds and write down its `auth` value. A bare `withSupabase()` with no config counts as `auth: 'user'`. Keep that list. Step 7 checks against it.

```bash
grep -rn "@supabase/server/adapters" src/
```

### 3. Decide what replaces each auth value

Use the table in "The auth trap" above. `auth: 'user'` and a bare `withSupabase()` become `withRequiredClaims()`. `auth: 'none'` needs no gate. `auth: 'publishable'` and `auth: 'secret'` have no composable gate: those endpoints stay on `withSupabase`, and leaving them unmigrated is the better outcome.

Do not reach for `withClaims()` here. It lets anonymous requests through by design.

```ts
// auth: 'user', or no config
toHono([withRequiredClaims(), withSupabaseClient()])

// auth: 'none'
toHono([withSupabaseClient()])

// auth: 'publishable' or auth: 'secret'
// Stop. Keep withSupabase for this endpoint.
```

### 4. Copy the bridge for your framework

One file, yours to own from here on: `src/lib/supabase-middleware.ts`, or `src/lib/supabase.guard.ts` for NestJS. Copy it as is. Some lines look redundant and are not. The Hono `c.res` clear-then-assign is the clearest example, and it carries the comment explaining why. Keep the comments.

```bash
npm install @supabase/middleware
mkdir -p src/lib
curl --fail -o src/lib/supabase-middleware.ts \
  https://raw.githubusercontent.com/supabase/server/main/examples/frameworks/hono/supabase-middleware.ts
```

### 5. Swap the registrations

One at a time, using the decision from step 3. Add `withSupabaseAdminClient()` from `@supabase/server/middleware/admin-client` only where the old code read `supabaseAdmin`. It needs the secret key.

```ts
// Before
import { withSupabase } from '@supabase/server/adapters/hono'
import { withSupabaseClient } from '@supabase/server/middleware/client'
// After
import { withRequiredClaims } from '@supabase/server/middleware/required-claims'

import { toHono } from './lib/supabase-middleware.js'

app.use('*', withSupabase({ auth: 'user' }))

app.use('*', toHono([withRequiredClaims(), withSupabaseClient()]))
```

### 6. Rewrite the call sites

The adapters exposed one nested object. The entries contribute flat keys. The same shape applies to `event.context` (H3), the route context (Elysia), and `req` (NestJS).

`userClaims` is not on that list. No entry contributes it. Rewrite each claims read against the field table in "The shape change" above.

```text
c.var.supabaseContext.supabase       ->  c.var.supabase
c.var.supabaseContext.supabaseAdmin  ->  c.var.supabaseAdmin
c.var.supabaseContext.userClaims.id  ->  c.var.jwtClaims.sub
```

```bash
grep -rn "supabaseContext" src/    # expect no results
```

### 7. Verify

Three checks, in this order. The second is what this procedure exists for.

Types: run the typecheck.

Auth: for every endpoint step 2 recorded as rejecting, prove it still rejects. A clean typecheck says nothing about it. A `200` on the first call is the failure this page is arranged around. It means the gate is missing, not that the endpoint is healthy.

Behavior: run your test suite, then exercise one migrated endpoint end to end. If it was behind `auth: 'user'`, sign in and confirm the handler sees the caller: `jwtClaims.sub` is the user id.

The rejection body changed even when the status did not. See the code table in "The auth trap" above.

```bash
npx tsc --noEmit

BASE=http://localhost:3000

# no credentials -> expect 401
curl -s -o /dev/null -w "%{http_code}\n" $BASE/your-endpoint

# a valid user token -> expect 200
curl -s -o /dev/null -w "%{http_code}\n" \
  -H "Authorization: Bearer $TOKEN" $BASE/your-endpoint
```

### 8. Clean up

Anything left is either an endpoint you kept on purpose (the `publishable` and `secret` cases from step 3) or one you missed. Uninstall the framework peer dependency only if nothing else uses it.

```bash
grep -rn "@supabase/server/adapters" src/
```

### Call-site cheat sheet

| Before                                                          | After                                                                |
| --------------------------------------------------------------- | -------------------------------------------------------------------- |
| `import { withSupabase } from '@supabase/server/adapters/hono'` | `import { toHono } from './lib/supabase-middleware.js'`              |
| `app.use('*', withSupabase({ auth: 'user' }))`                  | `app.use('*', toHono([withRequiredClaims(), withSupabaseClient()]))` |
| `app.use('*', withSupabase({ auth: 'none' }))`                  | `app.use('*', toHono([withSupabaseClient()]))`                       |
| `c.var.supabaseContext.supabase`                                | `c.var.supabase`                                                     |
| `c.var.supabaseContext.supabaseAdmin`                           | `c.var.supabaseAdmin`                                                |
| `c.var.supabaseContext.userClaims.id`                           | `c.var.jwtClaims.sub` (the field names change too; see the table)    |
| `event.context.supabaseContext.supabase` (H3)                   | `event.context.supabase`                                             |
| `req.supabaseContext.supabase` (NestJS)                         | `req.supabase`                                                       |

The adapters took `auth: 'user' | 'publishable' | 'secret' | 'none'` and did two jobs with it: verified the credentials, and rejected the request when they were missing or wrong. Of the composable entries, only `withRequiredClaims()` does both, and only for user mode. If you want the adapter's exact verify-then-build behavior with no rewrite, keep the top-level `withSupabase()`. It is not deprecated, and as an entry it composes with `pipeline`.

### Hand it to an agent

Paste this, and replace `hono` in the URL with `h3`, `elysia`, or `nestjs` (`supabase.guard.ts` for NestJS).

```text
Migrate this project off @supabase/server's framework adapters
(@supabase/server/adapters/*) onto @supabase/middleware entries. Work in the
order below. Do not start at step 3.

STEP 1: INVENTORY. Do this before editing anything.
Grep for `@supabase/server/adapters` and list every withSupabase(...)
registration it feeds, with that call's `auth` value. A bare withSupabase()
with no config means auth: 'user'. Show me this list before you edit.

STEP 2: DECIDE THE AUTH REPLACEMENT for each one. This is the step that can
open an endpoint up, so do it deliberately:
  auth: 'user' (or no config) -> withRequiredClaims() from
      '@supabase/server/middleware/required-claims'
  auth: 'none'                -> no gate needed
  auth: 'publishable'/'secret' -> STOP. There is no composable gate. Leave the
      endpoint on withSupabase and tell me about it. Do not hand-roll a key
      check.
The adapters REJECTED unauthenticated requests. withClaims() does NOT: it
contributes jwtClaims: null and falls through, turning a 401 endpoint into a
200 endpoint silently. Never use withClaims() as the replacement for
auth: 'user'. Never compose withClaims() and withRequiredClaims() together;
they share the jwtClaims key and that is a compile-time conflict.

STEP 3: FETCH THE BRIDGE. Add @supabase/middleware as a direct dependency of
the project; the bridge imports it. Then download
https://raw.githubusercontent.com/supabase/server/main/examples/frameworks/hono/supabase-middleware.ts
and save it as src/lib/supabase-middleware.ts, verbatim. Do not "improve",
condense, or drop comments from it.

STEP 4: SWAP each registration to the bridge called on an entry array, e.g.
  toHono([withRequiredClaims(), withSupabaseClient()])
For NestJS, call toNestGuard(entries) once, assign it to a const, and pass
that const to every @UseGuards().
Import the client entries from '@supabase/server/middleware/client' and
'@supabase/server/middleware/admin-client'. Only include
withSupabaseAdminClient() where the old code actually read supabaseAdmin.

STEP 5: REWRITE call sites from the nested shape to flat keys:
  c.var.supabaseContext.supabase       -> c.var.supabase
  c.var.supabaseContext.supabaseAdmin  -> c.var.supabaseAdmin
Apply the equivalent for event.context / the Elysia context / req.
userClaims is NOT one of these. No middleware contributes that key;
c.var.userClaims does not exist. The entries contribute jwtClaims, the RAW JWT
payload, with different field names:
  userClaims.id            -> jwtClaims.sub
  userClaims.role          -> jwtClaims.role
  userClaims.email         -> jwtClaims.email
  userClaims.appMetadata   -> jwtClaims.app_metadata
  userClaims.userMetadata  -> jwtClaims.user_metadata
Rewrite each read individually. Do NOT do a blanket rename; in plain
JavaScript that leaves .id undefined with no error.
When finished there must be no remaining reference to `supabaseContext`.

STEP 6: VERIFY. Run the typecheck. Then, for every endpoint you listed in
step 1 as rejecting, confirm an unauthenticated request still returns 401 and
an authenticated one still returns 200. A passing typecheck does not prove
this; check it separately.

CONSTRAINTS
- Do NOT remove the `c.res = undefined` line in the Hono bridge or its comment.
  It looks redundant and is not: when a response-phase entry returns a new
  Response, Hono merges the previous response's headers over it, reverting
  anything the entry rewrote.
- On Hono, put a second entry array in its own sub-app mounted with
  app.route(). A second app.use() statement leaves c.var untyped.
- On NestJS, do not put withCors in the guard's array. CORS is
  app.enableCors().

REPORT, as a table: every adapter registration you found, its old `auth` value,
and whether the migrated version still rejects anonymous requests. Then list
every file you changed and anything you could not migrate.
```
