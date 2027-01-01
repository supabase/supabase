# Game backend

Edge functions and database schemas for common game backend features, plus GameLift FlexMatch matchmaking:

| Function                                                  | What it does                                               |
| --------------------------------------------------------- | ---------------------------------------------------------- |
| [`leaderboard`](supabase/functions/leaderboard/README.md) | Leaderboard configs, score submission and rankings         |
| [`profile`](supabase/functions/profile/README.md)         | Per-user key/value storage                                 |
| [`inventory`](supabase/functions/inventory/README.md)     | Catalogue, wallet, purchases and the user's inventory      |
| [`gamelift`](supabase/functions/gamelift/README.md)       | Start GameLift FlexMatch matchmaking and look up the match |

`gamelift-flexmatch/` holds the AWS side of matchmaking: CloudFormation templates, the Lambda function that writes matchmaking events to `gamelift.match`, and the game server setup.

`aws-mock/` is a local mock of GameLift matchmaking and SQS, for running matchmaking without an AWS account.

## Layout

```
examples/game-backend/
├── supabase/
│   ├── config.toml
│   ├── functions/            # one folder per function, shared code in _shared/
│   ├── migrations/           # one migration per feature
│   └── seeds/                # example leaderboards and catalogue
├── gamelift-flexmatch/
│   ├── cloudformation/
│   ├── game-server/
│   └── lambda/               # matchmaking events -> gamelift.match
└── aws-mock/                 # local GameLift and SQS mock
```

## Prerequisites

- [Supabase CLI](https://supabase.com/docs/guides/cli) and Docker
- Node.js 26 or later, for the Lambda function
- For matchmaking without AWS: the mock in [`aws-mock/`](aws-mock/README.md), which serves the GameLift and SQS APIs on port `4566` (see [Matchmaking against a local AWS mock](#matchmaking-against-a-local-aws-mock))

Run all commands in Bash (Git Bash on Windows).

## Run the functions locally

### 1. Start Supabase

```bash
cd examples/game-backend
supabase start
```

This applies the migrations in `supabase/migrations` and the seeds in `supabase/seeds`. `supabase status` prints the URLs and keys used below:

| Value           | Used for                                                  |
| --------------- | --------------------------------------------------------- |
| `API_URL`       | `http://127.0.0.1:54321`                                  |
| `STUDIO_URL`    | `http://127.0.0.1:54323`                                  |
| `DB_URL`        | `postgresql://postgres:postgres@127.0.0.1:54322/postgres` |
| Publishable key | Signing in a test user                                    |
| Secret key      | The Lambda poller                                         |

To start from a clean database, run `supabase db reset`.

### 2. Create a test user

In Studio, open [Authentication → Users](http://127.0.0.1:54323/project/default/auth/users), click **Add user → Create new user**, and check **Auto Confirm User**.

Then sign in to get an access token:

```bash
curl -X POST 'http://127.0.0.1:54321/auth/v1/token?grant_type=password' \
  -H 'apikey: <publishable_key>' \
  -H 'Content-Type: application/json' \
  -d '{ "email": "player@example.com", "password": "<password>" }'
```

Use `access_token` from the response as `<access_token>` in the function READMEs. It expires after an hour; sign in again for a new one.

### 3. Call the functions

`supabase start` already serves every function. The READMEs have example requests for each one:

- [leaderboard](supabase/functions/leaderboard/README.md#run-locally)
- [profile](supabase/functions/profile/README.md#run-locally)
- [inventory](supabase/functions/inventory/README.md#run-locally)

`gamelift` needs AWS settings first; see below.

## Matchmaking against a local AWS mock

This runs the whole matchmaking flow on your machine:

```
client -> gamelift function -> mock GameLift -> mock SQS queue -> Lambda poller -> gamelift.match -> Realtime broadcast
```

The mock serves GameLift (`StartMatchmaking`, `DescribeMatchmaking`, `ListLocations`) and SQS on port `4566`. `aws-mock/resources.json` defines the matchmaking configuration `fakegame` and the queue `eventbridge-gamelift-events-queue`, and the mock publishes an event to that queue on each ticket status change, the way EventBridge does in AWS.

### 1. Start the AWS mock

From `examples/game-backend`:

```bash
cd aws-mock
docker compose up -d --build
cd ..
```

Check it's answering:

```bash
curl http://127.0.0.1:4566/_mock/state
```

The mock keeps everything in memory. `docker compose restart` in `aws-mock` (or `curl -X POST http://127.0.0.1:4566/_mock/reset`) clears tickets and queues.

### 2. Point the gamelift function at the mock

Create `supabase/.env.local`:

```bash
cp supabase/.env.local.example supabase/.env.local
```

```text
AWS_ENDPOINT_URL=http://host.docker.internal:4566
AWS_ACCESS_KEY_ID=test
AWS_SECRET_ACCESS_KEY=test
AWS_REGION=us-east-1
```

Functions run inside Docker, where `localhost` is the function's own container, so the endpoint is `host.docker.internal`, not `127.0.0.1`. The mock accepts any keys; never put real AWS keys in a file that sets `AWS_ENDPOINT_URL`.

On native Linux, Docker Engine doesn't provide `host.docker.internal`. Start the mock with the Linux override instead, which also publishes it on the gateway of the stack's Docker network, and use that address:

```bash
cd aws-mock
export AWS_MOCK_GATEWAY=$(docker network inspect supabase_network_game_backend -f '{{(index .IPAM.Config 0).Gateway}}')
docker compose -f docker-compose.yml -f docker-compose.linux.yml up -d --build
cd ..
```

Set `AWS_ENDPOINT_URL=http://<gateway>:4566`, with the address in `$AWS_MOCK_GATEWAY`. Every container on the host can then reach the mock and reset it; see [aws-mock/README.md](aws-mock/README.md#native-linux).

Serve the functions with that file:

```bash
supabase functions serve --env-file supabase/.env.local
```

`supabase start` alone doesn't read `supabase/.env.local`. Env files are read once at startup: after changing it, stop `functions serve` (Ctrl+C) and run it again.

### 3. Run the Lambda poller

In AWS, an SQS event source runs the Lambda function for each queue message. Locally, `npm run poll` reads the mock queue and calls the same handler.

In a second terminal:

```bash
cd examples/game-backend/gamelift-flexmatch/lambda
cp .env.example .env
npm install
```

Edit `.env`:

```text
SUPABASE_URL=http://127.0.0.1:54321
SUPABASE_SERVICE_ROLE_KEY=<secret key from supabase status>

AWS_ENDPOINT_URL=http://127.0.0.1:4566
AWS_ACCESS_KEY_ID=test
AWS_SECRET_ACCESS_KEY=test
AWS_REGION=us-east-1
```

- `SUPABASE_URL` is the API URL, not the database port.
- The key must be the local stack's **secret** key (`sb_secret_...`) or `service_role` key. The publishable or `anon` key gets `permission denied for schema gamelift`.
- The poller runs on your machine, not in Docker, so the mock is at `127.0.0.1`.

Start it:

```bash
npm run poll
```

At startup it logs `Supabase config loaded from environment variables: url=http://127.0.0.1:54321, key=secret key`. Leave it running.

### 4. Start a match

With a test user's access token (see [Create a test user](#2-create-a-test-user)):

```bash
# The locations to ping
curl 'http://127.0.0.1:54321/functions/v1/gamelift/locations' \
  -H 'Authorization: Bearer <access_token>'

# Start matchmaking: latency in milliseconds by region
curl -X POST 'http://127.0.0.1:54321/functions/v1/gamelift/match' \
  -H 'Authorization: Bearer <access_token>' \
  -H 'Content-Type: application/json' \
  -d '{ "us-east-1": 42, "eu-west-1": 58 }'

# The match for the ticket, with its current status
curl 'http://127.0.0.1:54321/functions/v1/gamelift/match/<ticket_id>' \
  -H 'Authorization: Bearer <access_token>'
```

The mock moves the ticket through `QUEUED` → `SEARCHING` → `COMPLETED` over a few seconds, and the poller logs each event as it updates `gamelift.match`. A match needs 2 players: start matchmaking for a second test user, or wait about 10 seconds for the mock to relax the rule and match one player alone. Most tickets complete; a few time out or fail on purpose.

You can watch the rows change in Studio's Table Editor (schema `gamelift`, table `match`).

### Troubleshooting

| Symptom                                               | Fix                                                                                                                                                                 |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `gamelift` function logs `awsRegion undefined`        | The functions didn't get the env file. Run `supabase functions serve --env-file supabase/.env.local`.                                                               |
| `gamelift` function can't connect to the mock         | `AWS_ENDPOINT_URL` in `supabase/.env.local` must use `host.docker.internal` (Docker Desktop) or the stack network's gateway (native Linux), not `localhost` or `127.0.0.1`. |
| Poller: `fetch failed` / `ECONNREFUSED`               | `SUPABASE_URL` in the Lambda `.env` must be `http://127.0.0.1:54321`, and Supabase must be running.                                                                 |
| Poller: `Invalid API key` or 401                      | `SUPABASE_SERVICE_ROLE_KEY` isn't the local stack's key. Copy the secret key from `supabase status`.                                                                |
| Poller: `permission denied for schema gamelift`       | The key is the publishable or `anon` key. Use the secret key.                                                                                                       |
| Poller can't find the queue                           | The mock isn't running, or `AWS_ENDPOINT_URL` in the Lambda `.env` isn't `http://127.0.0.1:4566`.                                                                   |
| Messages pile up in `eventbridge-gamelift-events-dlq` | A message failed 3 times. Peek at them with `curl http://127.0.0.1:4566/_mock/queues/eventbridge-gamelift-events-dlq/messages`, fix the cause, then reset the mock. |
| `supabase stop` leaves containers running             | They belong to another project. Stop them by ID, for example `supabase stop --project-id supabase`.                                                                 |

## Deploy to AWS and a hosted project

- [gamelift-flexmatch/deployment.md](gamelift-flexmatch/deployment.md): the AWS side (event pipeline, fleet, FlexMatch and the Lambda function)
- [gamelift-flexmatch/supabase-deployment.md](gamelift-flexmatch/supabase-deployment.md): the Supabase side on a hosted project
- Each function's README has a **Deploy** section
