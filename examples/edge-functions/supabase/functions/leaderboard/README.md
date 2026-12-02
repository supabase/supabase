# Leaderboard

Leaderboards with configurable scoring. Each leaderboard has a config that sets how scores combine:

| `leaderboard_processing_type_id` | Type  | Keeps                      | Ranking       |
| -------------------------------- | ----- | -------------------------- | ------------- |
| `1`                              | `Max` | The player's highest score | Highest first |
| `2`                              | `Sum` | The total of all scores    | Highest first |
| `3`                              | `Min` | The player's lowest score  | Lowest first  |

The migration creates three example leaderboards: `global` (Max), `global-sum` (Sum) and `global-min` (Min).

One Edge Function built with [Hono](https://hono.dev), with auth from [`@supabase/server`](https://www.npmjs.com/package/@supabase/server). The tables are locked with RLS; the function reads and writes them with the service role, and always takes the user ID from the verified access token.

## Routes

Every route needs a signed-in user's access token (`Authorization: Bearer <access_token>`).

| Method  | Path                                    | Description                                                                                             |
| ------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `GET`   | `/functions/v1/leaderboard/config`      | List the leaderboard configs                                                                            |
| `GET`   | `/functions/v1/leaderboard/config/{id}` | Get one config                                                                                          |
| `POST`  | `/functions/v1/leaderboard/config`      | Create a config (`key`, `name`, `leaderboard_processing_type_id`, optional `start_date`, `finish_date`) |
| `PATCH` | `/functions/v1/leaderboard/config/{id}` | Update a config                                                                                         |
| `POST`  | `/functions/v1/leaderboard/submit`      | Submit scores to up to 20 leaderboards at once, keyed by leaderboard key                                |
| `GET`   | `/functions/v1/leaderboard/{id}`        | The user's position, with the 5 players above and below                                                 |
| `POST`  | `/functions/v1/leaderboard/{id}`        | A page of the leaderboard: `{ "limit": 10, "offset": 0 }`                                               |

`{id}` is the numeric leaderboard config ID.

> **Note:** this is an example. Any signed-in user can create and update configs. Restrict the `/config` write routes to an admin role before using this in production.

## Files

- `index.ts`: routes and auth
- `../_shared/leaderboards/`: database calls (`helper.ts`), types (`model.ts`) and request validation (`validation.ts`)
- `../_shared/helper.ts`, `../_shared/validation-helper.ts`: shared JSON and validation helpers
- `../../migrations/20261116095401_leaderboard.sql`: the `leaderboard` schema, processing types, example leaderboards and ranking functions

## Run locally

From `examples/edge-functions`:

```bash
supabase start                      # applies the migrations in supabase/migrations
supabase functions serve leaderboard
```

Sign in a test user to get an access token, then:

```bash
# Submit a score to two leaderboards
curl -X POST 'http://localhost:54321/functions/v1/leaderboard/submit' \
  -H 'Authorization: Bearer <access_token>' \
  -H 'Content-Type: application/json' \
  -d '{ "global": 1200, "global-sum": 1200 }'

# The user's position on leaderboard 1 (global)
curl 'http://localhost:54321/functions/v1/leaderboard/1' \
  -H 'Authorization: Bearer <access_token>'
```

## Deploy

```bash
supabase db push
supabase functions deploy leaderboard
```
