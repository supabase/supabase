# Leaderboard

Leaderboards with configurable scoring. Each leaderboard has a config that sets how scores combine:

| `leaderboard_processing_type_id` | Type  | Keeps                      | Ranking       |
| -------------------------------- | ----- | -------------------------- | ------------- |
| `1`                              | `Max` | The player's highest score | Highest first |
| `2`                              | `Sum` | The total of all scores    | Highest first |
| `3`                              | `Min` | The player's lowest score  | Lowest first  |

The seed `supabase/seeds/leaderboard/seed.sql`, not the migration, creates three example leaderboards: `global` (Max), `global-sum` (Sum) and `global-min` (Min). `supabase start` and `supabase db reset` run it locally; to create them on a hosted project, see [Deploy](#deploy).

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
| `POST`  | `/functions/v1/leaderboard/{id}`        | A page of the leaderboard: `{ "limit": 10, "offset": 0 }`. Both are optional whole numbers of 0 or more; the defaults are 10 and 0. |

`{id}` is the numeric leaderboard config ID.

### Submitting scores

Each leaderboard key in a submit is recorded in its own transaction, so a submit can partly succeed:

| Status                | Meaning                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `200`                 | Every score was recorded. The body maps each key to the user's position on that leaderboard.                       |
| `207`                 | Some scores were recorded. `submitted` lists the recorded keys with their positions. The other keys are in `failed` or `indeterminate`. |
| The failure's status  | No score is known to be recorded, for example `500`. The body has the same `submitted`, `failed` and `indeterminate` fields. |
| `400`                 | The body is invalid or a key has no active leaderboard. Nothing was recorded.                                      |

```json
{
  "error": "Some scores were not submitted",
  "submitted": { "global": [{ "position": 4, "score": 1200, "...": "..." }] },
  "failed": { "global-min": { "error": "Internal error", "code": "53300" } },
  "indeterminate": { "global-sum": { "error": "Internal error", "code": "" } }
}
```

- `failed`: the database rejected the score, so it wasn't recorded. These keys are safe to retry; a 4xx error fails again until the request changes.
- `indeterminate`: the request to the database timed out or lost its connection, so the score may or may not have been recorded. Don't retry these keys automatically. On a Sum leaderboard a retry of a recorded score adds it twice; check the user's score with `GET /functions/v1/leaderboard/{id}` first. On Max and Min leaderboards a retry with the same score is safe, because it can't change the result.
- Never resend a key from `submitted`. A key whose score was recorded but whose position couldn't be read is in `submitted` with the value `null`.

If the whole response is lost, the client can't tell which keys were recorded. Submits have no idempotency key, so the same rules as `indeterminate` apply to every key in the request.

> **Note:** this is an example. Any signed-in user can create and update configs. Restrict the `/config` write routes to an admin role before using this in production.

## Files

- `index.ts`: routes and auth
- `../_shared/leaderboards/`: database calls (`helper.ts`), types (`model.ts`) and request validation (`validation.ts`)
- `../_shared/helper.ts`, `../_shared/validation-helper.ts`: shared JSON and validation helpers
- `tests/`: unit tests for request validation, config creation, score submission and paging, with the database replaced by a fake
- `../../migrations/20261116095401_leaderboard.sql`: the `leaderboard` schema, processing types, example leaderboards and ranking functions

## Run locally

From `examples/game-backend`:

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

## Tests

From this folder:

```bash
deno task test
```

## Deploy

Link the hosted project first (`supabase link --project-ref <project-ref>`). `supabase db push` targets the local database unless you pass `--remote`; `supabase functions deploy` always targets the linked project.

```bash
supabase db push --remote --include-seed
supabase functions deploy leaderboard
```

On the hosted project, also add `leaderboard` to **Project Settings → Data API → Exposed schemas**. The function queries it with `.schema('leaderboard')`, and `supabase/config.toml` only exposes it on the local stack, so without this step every request fails with `Invalid schema: leaderboard`. Exposing the schema doesn't change who can access it: RLS still keeps clients out of its tables, and the function uses the service role.

`--include-seed` runs the seeds listed in `supabase/config.toml`. `supabase/seeds/leaderboard/seed.sql` creates the example leaderboards; without it, a new hosted database has no leaderboard configs and every submit is rejected. It also runs the inventory seed.
