# Supabase deployment (hosted project)

How to deploy the Supabase side of GameLift matchmaking to a hosted project: the database schema, the `gamelift` edge function and its AWS credentials, and the values the `gamelift-events` Lambda needs to reach the project.

For the AWS side (event pipeline, fleet, FlexMatch and the Lambda), see [deployment.md](deployment.md). Do this before [step 7](deployment.md#7-supabase-connection-secret) there: the Lambda secret needs this project's URL and key.

Run the commands in a Bash shell (Git Bash on Windows). AWS commands use the `supabase_admin` profile and **eu-west-1**, as in deployment.md.

## Project

The `gamelift` edge function and the Lambda also need a hosted Supabase project (`https://<project-ref>.supabase.co`). Find the project ref in the dashboard URL or under **Project Settings → General**.

## Project setup

The edge function and the migration are in the [`supabase` folder of the game backend example](../supabase/functions/gamelift/README.md):

- `../supabase/functions/gamelift/`: the `gamelift` function
- `../supabase/functions/_shared/`: the helpers it imports (`helper.ts`, `validation-helper.ts`, `db-error.ts` and `gamelift/`)
- `../supabase/migrations/20261207120000_gamelift.sql`: the `gamelift` schema

Deploy from `examples/game-backend`, or copy those files into your own project with the same layout. Link the project once:

```bash
cd ..
supabase link --project-ref <project-ref>
```

`withSupabase` checks the user's JWT itself, so the gateway shouldn't. `supabase/config.toml` already turns gateway JWT verification off for the function:

```toml
[functions.gamelift]
verify_jwt = false
```

If you copy the function into your own project, add this to that project's `supabase/config.toml`.

## Database

`supabase db push` targets the local database unless you pass `--remote`, which applies the migrations to the project linked above:

```bash
supabase db push --remote
```

Then add `gamelift` to **Project Settings → Data API → Exposed schemas**. The edge function and the Lambda both query it with `.schema('gamelift')`, and without this PostgREST rejects every request with `Invalid schema: gamelift`. The migration's grants and RLS still keep `anon` and `authenticated` out; only `service_role` can read or write matches.

The migration also adds the RLS policy on `realtime.messages` that lets players receive broadcasts on their own `match_ticket:<ticket_id>` channel only.

## AWS credentials for the edge function

Give the function long-lived access keys for a dedicated IAM user. Allow only the three GameLift calls it makes:

```bash
aws iam create-user --user-name supabase-gamelift-edge-function --profile supabase_admin

aws iam put-user-policy --user-name supabase-gamelift-edge-function \
  --policy-name gamelift-matchmaking \
  --policy-document '{
    "Version": "2012-10-17",
    "Statement": [
      { "Effect": "Allow",
        "Action": ["gamelift:StartMatchmaking", "gamelift:DescribeMatchmaking", "gamelift:ListLocations"],
        "Resource": "*" }
    ]
  }' \
  --profile supabase_admin
```

Create the access key and store it straight in the project's Edge Function secrets, so the secret key is never printed:

```bash
read -r AWS_KEY_ID AWS_KEY_SECRET < <(aws iam create-access-key \
  --user-name supabase-gamelift-edge-function \
  --query "AccessKey.[AccessKeyId,SecretAccessKey]" --output text \
  --profile supabase_admin)

supabase secrets set \
  AWS_ACCESS_KEY_ID=$AWS_KEY_ID \
  AWS_SECRET_ACCESS_KEY=$AWS_KEY_SECRET \
  AWS_REGION=eu-west-1 \
  --project-ref <project-ref>

unset AWS_KEY_ID AWS_KEY_SECRET
```

- `AWS_REGION` must be the region of the GameLift resources (`eu-west-1`): the function uses it for every GameLift call.
- Don't set `AWS_PROFILE`; the AWS SDK then skips the access-key variables.
- To rotate the key, create a new one, run `supabase secrets set` again, then `aws iam delete-access-key` the old one. A user can hold two keys at once, so there's no gap.

## Deploy the edge function

```bash
supabase functions deploy gamelift --project-ref <project-ref>
```

Redeploy after changing the function or anything in `_shared`. Secrets apply without a redeploy.

## Lambda secret values

In [step 7 of deployment.md](deployment.md#7-supabase-connection-secret), point the Lambda at the hosted project:

```json
{
  "SUPABASE_URL": "https://<project-ref>.supabase.co",
  "SUPABASE_SERVICE_ROLE_KEY": "<service_role API key or secret API key>"
}
```

`SUPABASE_SERVICE_ROLE_KEY` must be one of the project's **service-level API keys**, from **Project Settings → API Keys**:

- a secret API key (`sb_secret_...`), or
- the legacy `service_role` API key (a JWT starting `eyJ...`).

Either bypasses RLS, which the Lambda needs. **Don't use the `anon` or publishable (`sb_publishable_...`) API key.** On the API Keys page it sits next to the `service_role` key and looks the same (a JWT of the same length), but the migration grants it nothing on the `gamelift` schema. With it, every Lambda query fails with `code=42501, message=permission denied for schema gamelift`.

Keep the key out of Git; `secret.json` is gitignored.

To check which key the secret holds without printing it (this shows the URL and `service_role`, `secret key` or, if wrong, `anon`):

```bash
aws secretsmanager get-secret-value --secret-id gamelift-events/supabase \
  --region eu-west-1 --profile supabase_admin --query SecretString --output text |
node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const j=JSON.parse(s),k=j.SUPABASE_SERVICE_ROLE_KEY;console.log(j.SUPABASE_URL, k.startsWith('sb_')?k.split('_').slice(0,2).join('_')+' key':JSON.parse(Buffer.from(k.split('.')[1],'base64url')).role)})"
```

The Lambda also logs this at each cold start, in CloudWatch: `Supabase config loaded from secret ...: url=..., key=JWT role=service_role`. If the key is the wrong one, the log line says `(wrong key: needs service_role or secret)`.

## Tear down

```bash
# Delete the IAM user's keys and policy first; IAM won't delete a user that still has them
aws iam list-access-keys --user-name supabase-gamelift-edge-function --profile supabase_admin
aws iam delete-access-key --user-name supabase-gamelift-edge-function --access-key-id <key-id> --profile supabase_admin
aws iam delete-user-policy --user-name supabase-gamelift-edge-function --policy-name gamelift-matchmaking --profile supabase_admin
aws iam delete-user --user-name supabase-gamelift-edge-function --profile supabase_admin

supabase functions delete gamelift --project-ref <project-ref>
supabase secrets unset AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_REGION --project-ref <project-ref>
```
