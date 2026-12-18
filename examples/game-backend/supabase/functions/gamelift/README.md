# GameLift FlexMatch matchmaking

Player matchmaking with [Amazon GameLift FlexMatch](https://docs.aws.amazon.com/gamelift/latest/flexmatchguide/match-intro.html). The game client asks this function for the AWS locations to ping, sends its measured latencies back to start matchmaking, and gets the match status, including the game server's IP address and port once a match is placed.

One Edge Function built with [Hono](https://hono.dev), with auth from [`@supabase/server`](https://www.npmjs.com/package/@supabase/server). It calls GameLift with the [AWS SDK for JavaScript](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/gamelift/) and stores each ticket in `gamelift.match`. The table is locked with RLS; the function writes it with the service role and always takes the user ID from the verified access token.

## How a match flows

1. `GET /locations` lists the AWS locations the client can ping.
2. The client measures its latency to each location and sends them to `POST /match`. The function calls `StartMatchmaking` and stores the ticket.
3. FlexMatch sends status changes to EventBridge. A queue and a Lambda function ([`examples/game-backend/gamelift-flexmatch`](../../../gamelift-flexmatch/README.md)) update `gamelift.match` with each change.
4. A trigger on `gamelift.match` broadcasts each change on the private Realtime channel `match_ticket:<ticket_id>`, so the client can listen instead of polling.
5. `GET /match/{ticketId}` returns the stored match, after refreshing its status from GameLift.

## Routes

Every route needs a signed-in user's access token (`Authorization: Bearer <access_token>`).

| Method | Path                                      | Description                                                                                                 |
| ------ | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `GET`  | `/functions/v1/gamelift/locations`        | List the AWS locations to ping                                                                              |
| `POST` | `/functions/v1/gamelift/match`            | Start matchmaking. Body: latency in milliseconds by AWS region, for up to 20 regions: `{ "eu-west-1": 42 }` |
| `GET`  | `/functions/v1/gamelift/match/{ticketId}` | The user's match for a ticket, with its current status                                                      |

Invalid requests return `400` with `{ "error": "Invalid request", "props": { ... } }`, listing the problem with each field.

> **Note:** this is an example. The matchmaking configuration name (`fakegame`) and the player attributes are hard-coded in `../_shared/gamelift/gamelift-helper.ts`. A ticket that expires in GameLift leaves its match open.

## Files

- `index.ts`: auth, and builds the dependencies for each request
- `app.ts`: routes
- `../_shared/gamelift/`:
  - `handler-service.ts`: request handling
  - `gamelift-helper.ts`: GameLift calls
  - `gamelift-repository.ts`: database calls
  - `validation.ts`: request validation
  - `models.ts`: types
- `tests/`: unit tests, with the database and GameLift replaced by fakes
- `../../migrations/20261207120000_gamelift.sql`: the `gamelift` schema, the `match` table and the Realtime broadcast trigger

## AWS setup

The function needs AWS credentials allowed to call `gamelift:StartMatchmaking` on the matchmaking configuration, and `gamelift:DescribeMatchmaking` and `gamelift:ListLocations`. Set them with the region:

| Variable                | Value                                                                |
| ----------------------- | -------------------------------------------------------------------- |
| `AWS_ACCESS_KEY_ID`     | Access key of an IAM user for the function                           |
| `AWS_SECRET_ACCESS_KEY` | Its secret key                                                       |
| `AWS_REGION`            | The region of the matchmaking configuration, for example `eu-west-1` |

The function also needs a FlexMatch matchmaking configuration named `fakegame`, with a game session queue and fleet behind it, plus the EventBridge rule, queue and Lambda function that write status changes back to `gamelift.match`. The CloudFormation templates, the Lambda function and the deployment steps for all of these are in [`examples/game-backend/gamelift-flexmatch`](../../../gamelift-flexmatch/README.md).

## Run locally

From `examples/game-backend`:

```bash
cp supabase/.env.local.example supabase/.env.local   # then fill in the gamelift section
supabase start                                        # applies the migrations in supabase/migrations
supabase functions serve gamelift --env-file supabase/.env.local
```

`config.toml` adds `gamelift` to the Data API's exposed schemas, which the function needs to query the `gamelift` schema.

Sign in a test user to get an access token, then:

```bash
# The locations to ping
curl 'http://localhost:54321/functions/v1/gamelift/locations' \
  -H 'Authorization: Bearer <access_token>'

# Start matchmaking
curl -X POST 'http://localhost:54321/functions/v1/gamelift/match' \
  -H 'Authorization: Bearer <access_token>' \
  -H 'Content-Type: application/json' \
  -d '{ "eu-west-1": 42, "eu-central-1": 58 }'

# The match for a ticket
curl 'http://localhost:54321/functions/v1/gamelift/match/<ticket_id>' \
  -H 'Authorization: Bearer <access_token>'
```

## Tests

From this folder:

```bash
deno task test
```

## Deploy

```bash
supabase db push
supabase secrets set AWS_ACCESS_KEY_ID=... AWS_SECRET_ACCESS_KEY=... AWS_REGION=eu-west-1
supabase functions deploy gamelift
```

On a hosted project, also add `gamelift` to the exposed schemas under **Project Settings → Data API**.
