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

`value` must be a JSON object.

## Files

- `index.ts`: routes and auth
- `../_shared/profile/`: database calls (`helper.ts`), types (`model.ts`) and request validation (`validation.ts`)
- `../_shared/helper.ts`, `../_shared/validation-helper.ts`: shared JSON and validation helpers
- `../../migrations/20261117121200_profile.sql`: the `profile` schema, its RLS policies and functions

## Run locally

From `examples/edge-functions`:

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

## Deploy

```bash
supabase db push
supabase functions deploy profile
```
