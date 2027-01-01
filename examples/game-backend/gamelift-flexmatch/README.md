# GameLift FlexMatch matchmaking with Supabase

Player matchmaking with [Amazon GameLift FlexMatch](https://docs.aws.amazon.com/gamelift/latest/flexmatchguide/match-intro.html), using Supabase for auth, match storage and live status updates.

This folder holds the AWS side: CloudFormation templates, the Lambda function that writes FlexMatch events to the database, and the game server setup. The Supabase Edge Function that players call is in [`supabase/functions/gamelift`](../supabase/functions/gamelift/README.md).

## How it works

![Architecture](architecture.png)

1. When the game first starts, the client calls `GET /functions/v1/gamelift/locations`. The response can be cached; it doesn't need fetching for every match.
2. The Edge Function calls GameLift's `ListLocations` to get the locations available for game server hosting.
3. The client pings each location to measure its latency.
4. The client calls `POST /functions/v1/gamelift/match` with its latencies.
5. The Edge Function calls GameLift's `StartMatchmaking`. Matchmaking is asynchronous: the result arrives separately.
6. The Edge Function stores the matchmaking ticket and its status in `gamelift.match` and returns them to the client.
7. FlexMatch sends each status change to EventBridge.
8. EventBridge passes the event through SNS to an SQS queue.
9. The `gamelift-events` Lambda function reads the queue.
10. The Lambda function updates the match in the database. When a match succeeds, the event includes the game server's IP address and port, which are saved with it.
11. A trigger on `gamelift.match` broadcasts each change to the player on a private Realtime channel, `match_ticket:<ticket_id>`.
12. Once the match succeeds, the client connects to the game server.

## Limitations

This example is the simplest form of matchmaking: it matches 2 players, one per team.

- It doesn't use player attributes, such as skill, for matching.
- The fleet is in a single region, with a fixed size of one server.
- A ticket that expires in GameLift leaves its match open in the database.

## Prerequisites

1. An AWS account, and credentials allowed to deploy CloudFormation, GameLift, IAM, Lambda, S3, SNS, SQS and Secrets Manager resources.
2. A game server for GameLift. See [game-server/README.md](game-server/README.md).
3. A hosted Supabase project with the `gamelift` schema and Edge Function deployed. See [supabase-deployment.md](supabase-deployment.md).
4. Node.js 26 to build the Lambda function.

## Contents

| Path                                             | What                                                                  |
| ------------------------------------------------ | --------------------------------------------------------------------- |
| [deployment.md](deployment.md)                   | Deploying the AWS side, step by step                                  |
| [supabase-deployment.md](supabase-deployment.md) | Deploying the Supabase side to a hosted project                       |
| `cloudformation/eventbridge.json`                | EventBridge rule (this game's matchmaking and queue placement events only) → SNS topic → SQS queue, with a dead-letter queue |
| `cloudformation/gamelift-iam.json`               | Buckets and IAM roles for GameLift and the Lambda function            |
| `cloudformation/gamelift-matchmaking.json`       | Fleet, game session queue, matchmaking rule set and configuration     |
| `cloudformation/gamelift-events-lambda.json`     | The `gamelift-events` Lambda function, its SQS trigger and its secret |
| `lambda/`                                        | The Lambda function (TypeScript, bundled with esbuild)                |
| [game-server/](game-server/README.md)            | Running a game server with the GameLift game server wrapper           |

## Debug the Lambda function locally

```bash
cd lambda
npm install
cp .env.example .env   # set your hosted project's URL and service role key
npm run debug          # runs local-test.ts with a sample SQS event
```

### Process queue messages locally

`npm run poll` runs `poll-queue.ts`, a local stand-in for the Lambda's SQS trigger. It long-polls the `eventbridge-gamelift-events-queue` queue and passes each batch to the real handler, the way the event source mapping does: records the handler reports as failed stay on the queue and move to the dead-letter queue after 3 attempts.

It uses the queue the AWS SDK finds by default:

- **A local mock:** start [`aws-mock`](../aws-mock/README.md), then set `AWS_ENDPOINT_URL` and dummy keys in `.env` (see `.env.example`).
- **The real queue:** your AWS profile and region. Disable the Lambda's trigger first, or the Lambda and the script share the messages between them:

  ```bash
  uuid=$(aws lambda list-event-source-mappings --function-name gamelift-events \
    --query 'EventSourceMappings[0].UUID' --output text --region eu-west-1 --profile supabase_admin)
  aws lambda update-event-source-mapping --uuid "$uuid" --no-enabled --region eu-west-1 --profile supabase_admin
  ```

  Re-enable it with `--enabled` when you're done.

```bash
npm run poll   # Ctrl+C stops after the current batch
```

Run it from a terminal without another `AWS_ENDPOINT_URL` exported: variables already set in your shell take precedence over `.env`.
