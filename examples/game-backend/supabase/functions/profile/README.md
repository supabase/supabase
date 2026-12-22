# Profile

Per-user key/value storage. Each signed-in user can store JSON objects under keys of their choice, for example game settings or preferences. Users can only see and change their own values.

One Edge Function built with [Hono](https://hono.dev), with auth from [`@supabase/server`](https://www.npmjs.com/package/@supabase/server).

## Routes

Every route needs a signed-in user's access token (`Authorization: Bearer <access_token>`).

| Method   | Path                          | Description                                  |
| -------- | ----------------------------- | -------------------------------------------- |
| `GET`    | `/functions/v1/profile`       | List all of the user's keys and values       |
| `GET`    | `/functions/v1/profile/{key}` | Get one value                                |
| `POST`   | `/functions/v1/profile/{key}` | Create or replace a value: `{ "value": {} }` |
| `DELETE` | `/functions/v1/profile/{key}` | Delete a value                               |

`value` must be a JSON object. `{key}` can be up to 512 characters, counted as Unicode code points the way Postgres counts them, so an emoji counts as one character.

The list route returns every key, sorted by key. The function reads the keys in pages of up to 1,000, because PostgREST returns at most `max_rows` rows per request, and combines them into one response.

## Files

- `index.ts`: routes and auth
- `../_shared/profile/`: database calls (`helper.ts`), types (`model.ts`) and request validation (`validation.ts`)
- `../_shared/helper.ts`, `../_shared/validation-helper.ts`: shared JSON and validation helpers
- `tests/`: unit tests for the key length check and the paged list, with the database replaced by a fake
- `../../migrations/20261117121200_profile.sql`: the `profile` schema, its RLS policies and functions

## Run locally

From `examples/game-backend`:

```bash
supabase start                      # applies the migrations in supabase/migrations
supabase functions serve profile
```

Sign in a test user to get an access token, then:

```bash
curl -X POST 'http://localhost:54321/functions/v1/profile/settings' \
  -H 'Authorization: Bearer <access_token>' \
  -H 'Content-Type: application/json' \
  -d '{ "value": { "volume": 0.8, "language": "en" } }'

curl 'http://localhost:54321/functions/v1/profile/settings' \
  -H 'Authorization: Bearer <access_token>'
```

## Tests

From this folder:

```bash
deno task test
```

## Deploy

Link the hosted project first (`supabase link --project-ref <project-ref>`). `supabase db push` targets the local database unless you pass `--remote`; `supabase functions deploy` always targets the linked project.

```bash
supabase db push --remote
supabase functions deploy profile
```

On the hosted project, also add `profile` to **Project Settings → Data API → Exposed schemas**. The function queries it with `.schema('profile')`, and `supabase/config.toml` only exposes it on the local stack, so without this step every request fails with `Invalid schema: profile`. Exposing the schema doesn't change who can access it: RLS still limits each user to their own rows.
