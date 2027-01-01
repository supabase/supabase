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

## Connection info

`game_session_connection_info` on a match has the same shape whether this function or the `gamelift-events` Lambda function wrote it:

```json
{
  "gameSessionArn": "arn:aws:gamelift:eu-west-1::gamesession/fleet-.../...",
  "ipAddress": "203.0.113.10",
  "dnsName": "ec2-203-0-113-10.eu-west-1.compute.amazonaws.com",
  "port": 37016,
  "players": [
    { "playerId": "<user id>", "team": "red", "playerSessionId": "psess-..." },
    { "playerId": "<other user id>", "team": "blue" }
  ]
}
```

- Connect to the game server with `ipAddress` (or `dnsName`) and `port`. They are set once the status is `COMPLETED`.
- `players` lists every player in the match with their team. `playerId` is the player's Supabase user ID.
- `playerSessionId` is set only for the match owner's own players. A game server that validates player sessions admits whoever presents a session ID, so other players' IDs are never stored.
- If this function records `COMPLETED` before the Lambda function does, `players` contains only the owner's own players, because `DescribeMatchmaking` returns only the ticket's players.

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
cp supabase/.env.local.example supabase/.env.local   # set for aws-mock; for real AWS, remove AWS_ENDPOINT_URL and set your keys
supabase start                                        # applies the migrations in supabase/migrations
supabase functions serve gamelift --env-file supabase/.env.local
```

`config.toml` adds `gamelift` to the Data API's exposed schemas, which the function needs to query the `gamelift` schema.

To run without an AWS account, start the local mock in [`aws-mock`](../../../aws-mock/README.md). `supabase/.env.local.example` is already set up for it. The full flow, with the Lambda poller, is in [Matchmaking against a local AWS mock](../../../README.md#matchmaking-against-a-local-aws-mock).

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

Link the hosted project first (`supabase link --project-ref <project-ref>`). `supabase db push` targets the local database unless you pass `--remote`; `supabase functions deploy` always targets the linked project.

```bash
supabase db push --remote
supabase secrets set AWS_ACCESS_KEY_ID=... AWS_SECRET_ACCESS_KEY=... AWS_REGION=eu-west-1
supabase functions deploy gamelift
```

On a hosted project, also add `gamelift` to the exposed schemas under **Project Settings → Data API**.
