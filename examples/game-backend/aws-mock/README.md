# aws-mock

One local mock for the AWS APIs the `gamelift` edge function and the `gamelift-events` Lambda use: GameLift matchmaking and SNS → SQS.
Node + Hono, all state in memory, configured by `resources.json`. It lets you run the whole matchmaking flow without an AWS account; see [Matchmaking against a local AWS mock](../README.md#matchmaking-against-a-local-aws-mock).

The ticket engine publishes a GameLift matchmaking event on every status change, so
DescribeMatchmaking and the events on the queue always tell the same story: same match id, teams,
game session and player session ids.

## Run

From `examples/game-backend/aws-mock`:

```bash
docker compose up -d --build       # port 4566 on all interfaces
# or, without Docker (Node 24 or later):
npm install && npm start           # 127.0.0.1:4566; on native Linux: HOST=0.0.0.0 npm start
```

The mock has no authentication and the Compose file publishes it on all network interfaces, so any
machine that can reach yours on port 4566 can use it. Block the port in your firewall, or stop the
mock when you aren't using it.

Restarting is the reset (`docker compose restart`, or `POST /_mock/reset`). There's no deploy step:
queues, topic, subscription and matchmaking configuration come from `resources.json`.

| Client | Setting |
|---|---|
| `gamelift` edge function (Docker Desktop) | `AWS_ENDPOINT_URL=http://host.docker.internal:4566` in `supabase/.env.local` (as in `supabase/.env.local.example`), then `supabase functions serve --env-file supabase/.env.local` |
| `gamelift` edge function (native Linux) | As above, but with the gateway of the stack's Docker network: `AWS_ENDPOINT_URL=http://<gateway>:4566`, where `<gateway>` is the output of `docker network inspect supabase_network_game_backend -f '{{(index .IPAM.Config 0).Gateway}}'` |
| `gamelift-flexmatch/lambda` poller | `AWS_ENDPOINT_URL=http://127.0.0.1:4566` plus dummy keys and `AWS_REGION` in `gamelift-flexmatch/lambda/.env`, then `npm run poll` |
| AWS CLI (Git Bash, from `examples/game-backend`) | `. aws-mock/mock-env.sh` |

Edge functions run in Docker, so they reach the mock through the host, not `127.0.0.1`. Docker
Desktop provides `host.docker.internal` for that. Native Docker Engine on Linux doesn't, so use the
network gateway, which is the host's address on that network.

## What's mocked

| Service | Protocol | Operations |
|---|---|---|
| GameLift | JSON 1.1 | StartMatchmaking, DescribeMatchmaking, StopMatchmaking, ListLocations (paginated) |
| SQS | JSON 1.0 | GetQueueUrl, ListQueues, GetQueueAttributes, ReceiveMessage (long poll), SendMessage, DeleteMessage, DeleteMessageBatch, ChangeMessageVisibility, PurgeQueue |
| SNS | Query | Publish (raw or enveloped delivery to SQS), ListTopics |
| STS | Query | GetCallerIdentity (`000000000000`) |

SQS covers what the poller relies on: visibility timeout, `ApproximateReceiveCount`, redrive to the
DLQ after `maxReceiveCount`, and the MD5 checksums the SDK verifies.

## Matchmaking flow

```
StartMatchmaking -> QUEUED -> SEARCHING (MatchmakingSearching; outcome drawn)
  TIMED_OUT/CANCELLED outcome -> MatchmakingTimedOut / MatchmakingCancelled
  else wait until matchSize tickets are searching (or relaxAfterMs passes)
  -> PotentialMatchCreated -> [AcceptMatch, AcceptMatchCompleted if acceptanceRequired]
  -> MatchmakingSucceeded (COMPLETED, game session) or MatchmakingFailed
```

A ticket still searching after `requestTimeoutSeconds` times out. Players with latency to an
`errorRules` region get that error from StartMatchmaking (af-south-1 → Throttling, me-south-1 →
InvalidRequest, il-central-1 → InternalService).

## Control API

| Request | Does |
|---|---|
| `GET /_mock/state` | ticket counts by status, queue depths, scenario |
| `GET /_mock/tickets`, `GET /_mock/tickets/:id` | tickets, with match id and drawn outcome |
| `POST /_mock/tickets/:id/status` `{"status":"TIMED_OUT","publishEvent":false}` | force a status; `publishEvent:false` tests the DescribeMatchmaking fallback |
| `GET /_mock/scenario`, `PUT /_mock/scenario` `{"matchSize":4}` | read / partly update outcomes, delays, match size, autoProgress, publishEvents |
| `POST /_mock/reset` | clear tickets and queues, restore the scenario |
| `GET /_mock/queues`, `GET /_mock/queues/:name/messages` | queue depths; peek messages (e.g. the DLQ) without receiving |
| `GET /_mock/requests?service=gamelift&limit=20` | recent requests and responses |

Scenario changes last until restart or reset; to change defaults, edit `resources.json`.

## Tests

```bash
npm test         # contract tests: real AWS SDK v3 clients against the mock
npm run typecheck
```

## Not covered

CloudFormation, IAM, S3 and the Lambda runtime aren't mocked: the templates aren't deployed locally
and `dist/function.zip` isn't run. The events follow the shape `../gamelift-flexmatch/lambda/lib/models.ts`
reads; keep `src/gamelift/events.ts` in step if that changes.
