# AWS deployment

How to deploy the AWS side of GameLift matchmaking: the event pipeline, the IAM roles and buckets, the game server build, the fleet and FlexMatch, and the `gamelift-events` Lambda.

Run every command from `examples/game-backend/gamelift-flexmatch` in a Bash shell (Git Bash on Windows).

The following examples use the region **eu-west-1** and there exists a profile named `supabase_admin`. This profile has sufficient privileges to deploy gamelift and lambdas.

## What gets deployed

| Step | Stack / resource         | Template                                     | Creates                                                                                                                                |
| ---- | ------------------------ | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `eventbridge`            | `cloudformation/eventbridge.json`            | EventBridge rule for this game's matchmaking and queue placement events → SNS topic → SQS queue `eventbridge-gamelift-events-queue`, plus dead-letter queue `eventbridge-gamelift-events-dlq` |
| 2    | `gamelift-iam`           | `cloudformation/gamelift-iam.json`           | Build bucket, Lambda code bucket, GameLift storage role, game server role, `gamelift-events-lambda-role`                               |
| 3–4  | GameLift build           | — (`aws gamelift create-build`)              | The `fakegame` server build                                                                                                            |
| 5    | `gamelift-matchmaking`   | `cloudformation/gamelift-matchmaking.json`   | Fleet, game session queue, matchmaking rule set and configuration                                                                      |
| 6    | `gamelift-events-lambda` | `cloudformation/gamelift-events-lambda.json` | `gamelift-events` Lambda, its SQS trigger, the `gamelift-events/supabase` secret                                                       |
| 7    | Secret value             | —                                            | The Supabase URL and service role key the Lambda reads                                                                                 |

The stacks don't import each other's outputs. They find each other by **name** (for example the queue `eventbridge-gamelift-events-queue` and the role `gamelift-events-lambda-role`), so keep the stack names below.

## 1. Event pipeline

```bash
aws cloudformation deploy \
  --stack-name eventbridge \
  --template-file cloudformation/eventbridge.json \
  --region eu-west-1 \
  --profile supabase_admin
```

A message that fails 3 times (`MaxReceiveCount`) moves to the dead-letter queue, which keeps it for 14 days.

The rule forwards only events whose `resources` is this game's matchmaking configuration (`fakegame`) or game session queue (`fakegame-queue`), so events from other GameLift workloads in the account don't reach the queue. Fleet state events aren't forwarded: the fleet ID is generated in step 5, after this rule exists. `GameName` must be the same here and in step 5; if you rename the game, redeploy this stack with `--parameter-overrides GameName=<name>`.

## 2. IAM roles and buckets

```bash
aws cloudformation deploy \
  --stack-name gamelift-iam \
  --template-file cloudformation/gamelift-iam.json \
  --capabilities CAPABILITY_IAM CAPABILITY_NAMED_IAM \
  --region eu-west-1 \
  --profile supabase_admin \
  --parameter-overrides \
    BuildBucketName=supabase-game-build
```

Bucket names are global across all AWS accounts. If a name is taken, override it here (`GameLiftEventsLambdaBucketName` defaults to `supabase-gamelift-events-lambda`) and use the same name in the later steps.

## 3. Upload the game server build

Package the Linux build first (wrapper, `config.yaml`, `install.sh` and the game server only), as described in [game-server/README.md](game-server/README.md#package-the-linux-build). That creates `game-server/fakegame-linux.zip`.

```bash
aws s3 cp game-server/fakegame-linux.zip s3://supabase-game-build/builds/fakegame-linux.zip \
    --region eu-west-1 \
    --profile supabase_admin
```

## 4. Create the GameLift build

GameLift reads the zip using the storage role from step 2. Its name ends in a random suffix, so read the ARN from the stack instead of hard-coding it:

```bash
STORAGE_ROLE_ARN=$(aws cloudformation describe-stacks --stack-name gamelift-iam \
  --query "Stacks[0].Outputs[?OutputKey=='GameLiftStorageRoleArn'].OutputValue" --output text \
  --region eu-west-1 \
  --profile supabase_admin)

aws gamelift create-build \
  --name fakegame \
  --build-version 1 \
  --operating-system AMAZON_LINUX_2023 \
  --server-sdk-version "5.6.0" \
  --storage-location "Bucket=supabase-game-build,Key=builds/fakegame-linux.zip,RoleArn=$STORAGE_ROLE_ARN" \
  --query "Build.BuildId" --output text \
  --region eu-west-1 \
  --profile supabase_admin
```

The command prints the build ID (`build-...`), which you need in step 5.

Wait for the build to be `READY` before step 5:

```bash
aws gamelift describe-build --build-id <build-id> \
  --query "Build.Status" --output text \
  --region eu-west-1 \
  --profile supabase_admin
```

## 5. Fleet and FlexMatch

The first deploy needs the build ID from step 4 and the game server role from step 2:

```bash
INSTANCE_ROLE_ARN=$(aws cloudformation describe-stacks --stack-name gamelift-iam \
  --query "Stacks[0].Outputs[?OutputKey=='GameLiftServerExecutionRoleArn'].OutputValue" --output text \
  --region eu-west-1 \
  --profile supabase_admin)

aws cloudformation deploy \
  --stack-name gamelift-matchmaking \
  --template-file cloudformation/gamelift-matchmaking.json \
  --parameter-overrides \
    BuildId=<build-id> \
    InstanceRoleArn=$INSTANCE_ROLE_ARN \
  --region eu-west-1 \
  --profile supabase_admin
```

- This takes **20–40 minutes**: CloudFormation waits for the fleet to become active. If the game server doesn't start, the whole stack rolls back.
- The matchmaking configuration is named `fakegame` because the `gamelift` edge function starts matchmaking with that name.
- Later deploys can leave out `BuildId` and `InstanceRoleArn`; `deploy` keeps their previous values. To stop paying for the instance but keep the fleet, deploy with `DesiredEC2Instances=0` (see [Day-to-day changes](#day-to-day-changes)). Matches can't be placed while it's 0.

## 6. The gamelift-events Lambda

Build the zip, upload it under a **new key** (CloudFormation only redeploys the code when the key changes), then deploy:

```bash
(cd lambda && npm install && npm run package)

KEY=$(date +%Y-%m-%d-%H%M%S).zip

aws s3 cp lambda/dist/function.zip s3://supabase-gamelift-events-lambda/$KEY \
    --region eu-west-1 \
    --profile supabase_admin

aws cloudformation deploy \
    --template-file cloudformation/gamelift-events-lambda.json \
    --stack-name gamelift-events-lambda \
    --parameter-overrides CodeS3Key=$KEY CodeS3Bucket=supabase-gamelift-events-lambda \
    --capabilities CAPABILITY_IAM \
    --region eu-west-1 \
    --profile supabase_admin
```

The stack creates the secret `gamelift-events/supabase` with empty values. Until step 7 fills it in, the Lambda fails at startup and the queue keeps the messages (after 3 attempts they move to the dead-letter queue).

## 7. Supabase connection secret

Create `lambda/secret.json` (gitignored; never commit it). For a hosted project, the URL and key are described in [supabase-deployment.md](supabase-deployment.md#lambda-secret-values).

`SUPABASE_SERVICE_ROLE_KEY` must be a service-level Supabase API key from **Project Settings → API Keys**: a secret API key (`sb_secret_...`) or the legacy `service_role` API key. The `anon` or publishable API key doesn't work, and every query fails with `permission denied for schema gamelift`.

```json
{
  "SUPABASE_URL": "https://<project-ref>.supabase.co",
  "SUPABASE_SERVICE_ROLE_KEY": "<service_role API key or secret API key>"
}
```

```bash
aws secretsmanager put-secret-value --secret-id gamelift-events/supabase \
    --secret-string file://lambda/secret.json \
    --region eu-west-1 \
    --profile supabase_admin

# Restart the Lambda so its next cold start reads the new values
aws lambda update-function-configuration \
  --function-name gamelift-events \
  --description "Reload secret $(date +%Y-%m-%dT%H:%M:%S)" \
  --region eu-west-1 \
  --profile supabase_admin
```

The Lambda reads the secret once per cold start. Changing its configuration (here, the description) replaces the running instances, so the new values apply straight away.

## Check it works

```bash
# Every stack should be CREATE_COMPLETE or UPDATE_COMPLETE
aws cloudformation list-stacks \
  --query "StackSummaries[?starts_with(StackName,'gamelift') || StackName=='eventbridge'] | [?StackStatus!='DELETE_COMPLETE'].[StackName,StackStatus]" \
  --output table --region eu-west-1 --profile supabase_admin

# The Lambda role: three inline policies (consume-gamelift-events-queue, write-function-logs,
# read-supabase-secret) and no attached managed policies
aws iam list-role-policies --role-name gamelift-events-lambda-role --profile supabase_admin
aws iam list-attached-role-policies --role-name gamelift-events-lambda-role --profile supabase_admin

# Lambda logs: no "Init Error"
aws logs tail /aws/lambda/gamelift-events --since 15m --region eu-west-1 --profile supabase_admin

# Messages waiting on the dead-letter queue (should be 0)
aws sqs get-queue-attributes \
  --queue-url $(aws sqs get-queue-url --queue-name eventbridge-gamelift-events-dlq --query QueueUrl --output text --region eu-west-1 --profile supabase_admin) \
  --attribute-names ApproximateNumberOfMessages \
  --region eu-west-1 --profile supabase_admin
```

## Supabase side (hosted project)

The Supabase side — the `gamelift` schema, the `gamelift` edge function and its AWS credentials, and the values for the Lambda secret — is in [supabase-deployment.md](supabase-deployment.md). Do it before step 7, which needs the project's URL and key.

## Day-to-day changes

| Change                  | What to do                                                                                                                                                                                                                                    |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| New game server version | Steps 3–4 with a new `--build-version`, then step 5 with the new `BuildId`. GameLift can't change a fleet's build, so CloudFormation creates a new fleet, points the queue at it, and deletes the old one.                                    |
| New Lambda code         | Step 6 (new `KEY` each time)                                                                                                                                                                                                                  |
| New URL                 | Update `secret.json`, then step 7. No redeploy needed.                                                                                                                                                                                        |
| Park the fleet          | `aws cloudformation deploy --stack-name gamelift-matchmaking --template-file cloudformation/gamelift-matchmaking.json --parameter-overrides DesiredEC2Instances=0 --region eu-west-1 --profile supabase_admin` (set it back to `1` to resume) |

## Tear down

Delete in reverse order. `gamelift-iam` last, because the other stacks use its roles. Its role can't be deleted while the Lambda stack's `read-supabase-secret` policy is still attached.

```bash
aws cloudformation delete-stack --stack-name gamelift-events-lambda --region eu-west-1 --profile supabase_admin
aws cloudformation delete-stack --stack-name gamelift-matchmaking --region eu-west-1 --profile supabase_admin
aws cloudformation delete-stack --stack-name eventbridge --region eu-west-1 --profile supabase_admin
aws cloudformation delete-stack --stack-name gamelift-iam --region eu-west-1 --profile supabase_admin
```

`delete-stack` returns immediately; use `aws cloudformation wait stack-delete-complete --stack-name <name> ...` before deleting the next one.

Some things are kept on purpose and must be deleted by hand:

- The **secret** `gamelift-events/supabase` (`DeletionPolicy: Retain`, so the key isn't lost with the stack). Without `--force-delete-without-recovery`, its name stays taken for 30 days and a redeploy of step 6 fails.

  ```bash
  aws secretsmanager delete-secret --secret-id gamelift-events/supabase \
    --force-delete-without-recovery --region eu-west-1 --profile supabase_admin
  ```

- The **S3 buckets** (also `Retain`). Empty them first; they're versioned, so old versions need deleting too.
- The **GameLift build**: `aws gamelift delete-build --build-id <build-id> --region eu-west-1 --profile supabase_admin`

## Known gotchas

- **Bucket names**: no trailing spaces, and globally unique.
- **`--` not `—`**: an em dash pasted into a server parameter fails GameLift's validation.
- **`PlayerIpRange=0.0.0.0/32` blocks every player**; use `0.0.0.0/0`.
- **`AdditionalPlayerCount` must be 0** for this 2-player rule set, or every ticket times out. The template sets it.
- **Don't set `--notification-target`** on the matchmaking configuration or queue. The SNS topic only accepts EventBridge, and EventBridge already delivers the events.
- **The Lambda zip must have `index.mjs` at its root.** `npm run package` writes `dist/function.zip` with `zip.mjs`, which uses only Node, so it works the same on Windows, Linux and macOS. Don't zip the `dist` folder itself, or Lambda can't find the handler.
- **SSO tokens expire.** If a command fails with `Token has expired`, run `aws sso login --profile supabase_admin` again.
