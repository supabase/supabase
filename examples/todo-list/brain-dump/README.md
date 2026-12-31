# Brain Dump

A quiet place to turn scattered thoughts into a manageable day. Add tasks, choose priorities and due dates, and keep track of what is done. Start with a browser demo, then connect Supabase for accounts and live sync. AI organization is optional.

## Try it locally

Use Node.js 22 or newer. From this directory, run the app with no install, build, account, or API key.

```sh
node scripts/serve.mjs
```

Open [127.0.0.1:3000](http://127.0.0.1:3000). Set `PORT` to choose another port. The development server listens on your computer's loopback interface.

The demo begins with sample tasks and saves changes in this browser's local storage. Clearing site data removes those tasks. Local tasks stay separate from cloud accounts and are never uploaded automatically. Signing out returns to the local list. Guest accounts and registered accounts each have their own cloud list.

## Connect a local Supabase stack

The commands in this README use Supabase CLI `v3.9.0-beta.7`. Install it from the [official release](https://github.com/supabase/cli/releases/tag/v3.9.0-beta.7) and check `supabase --version` before continuing. Native stacks are experimental and require a supported platform, such as Apple Silicon macOS or Linux x64/arm64. The browser-only demo above does not need the CLI.

From this directory, start a native stack with Database, Auth, REST, and Realtime. The stack downloads the service binaries it needs. Review [the migration](supabase/migrations/20261230165000_brain_dump.sql) before applying it.

```sh
export SUPABASE_EXPERIMENTAL_STACK_ENABLED=1
supabase stack start --runtime native --eager --exclude storage,functions,studio,mail,analytics,pooler
supabase db push
supabase stack status --env --output-format text
```

To try cloud guests locally, set `SUPABASE_AUTH_ENABLE_ANONYMOUS_SIGN_INS=true` in the environment of the `stack start` command. Leave it unset to keep anonymous sign-ins disabled. For example, on a fresh stack use:

```sh
SUPABASE_AUTH_ENABLE_ANONYMOUS_SIGN_INS=true supabase stack start --runtime native --eager --exclude storage,functions,studio,mail,analytics,pooler
```

Copy only the stack's `API_URL` and public `ANON_KEY` into a private `.env.local` file in this directory, using the names below. Do not copy secret keys, database passwords, or the full status output into the app's configuration. Keep `.env.local` outside `supabase/compute/` and out of version control.

```dotenv
SUPABASE_URL=<API_URL-from-stack-status>
SUPABASE_ANON_KEY=<ANON_KEY-from-stack-status>
```

Stop the browser-only server if it is still running, then start it with the local project configuration:

```sh
node --env-file=.env.local scripts/serve.mjs
```

Open [127.0.0.1:3000](http://127.0.0.1:3000) and sign up or sign in. Email/password sign-in is enabled by default locally, and email confirmation is disabled. Mail delivery is excluded from this stack. If you enable confirmations, also enable the mail capability and configure the Auth redirect URL for the app. A guest starts with an empty cloud list, separate from the local demo list.

Stop this stack when finished. Its data is preserved:

```sh
supabase stack stop
```

## Connect a hosted Supabase project

Use a project you control. Review [the migration](supabase/migrations/20261230165000_brain_dump.sql), then apply it through the Supabase SQL editor or the CLI. Set `PROJECT_REF` to your project's reference before running the commands below.

```sh
PROJECT_REF='your-project-reference'
supabase login
supabase db push --remote="$PROJECT_REF"
```

Enable email and password sign-in in Supabase Authentication. Set the Auth Site URL to the full app URL with a trailing slash and allow that URL in the redirect settings. For a hosted gateway, use `https://<project-ref>.supabase.co/compute/v1/brain-dump/`. For local development, use `http://127.0.0.1:3000/`. Email confirmation follows your project's Auth settings.

For optional cloud guests, enable anonymous sign-ins in Supabase Authentication. The app's guest button creates an anonymous Auth user with the same task isolation as registered users. Creating an account while signed in as a guest upgrades that identity so its tasks remain attached. Signing out of an unconverted guest can lose access to that guest's tasks. The browser demo works without enabling guests.

Create a private environment file outside the Compute source directory, such as `.env.local` in this directory. Keep it out of version control.

```dotenv
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_ANON_KEY=<publishable-or-legacy-anon-key>
```

```sh
node --env-file=.env.local scripts/serve.mjs
```

Use only a publishable key or the legacy `anon` key. The server rejects service role and secret keys from its public configuration. No privileged Supabase key is needed.

The migration creates `public.brain_dump_tasks`, enables row level security, and grants access only to signed-in users whose Auth ID matches the row's `user_id`. Supabase anonymous Auth users count as signed-in users for these policies. It creates the `supabase_realtime` publication if missing and adds the task table when needed. Insert and update notifications follow the user's identity. Delete notifications contain row IDs and trigger a refresh only for tasks already visible to that user.

## Deploy to Compute

Deployment requires a project with experimental Compute access and Supabase CLI `v3.9.0-beta.7`. This example is not registered in the hosted template catalog. Use the checked-out source and the commands below to deploy it. The Compute service exports a Node `fetch` handler and packages only `supabase/compute/brain-dump/`. It has no server runtime dependencies or build step. Its readiness endpoint is `/health`.

Use a dedicated test project with only trusted apps: Compute services on the same origin share browser storage. The gateway must serve HTML and JavaScript with their original content types. Verify the app loads and account access works before sharing its URL.

Review the target project and migration before running these commands. They apply the database migration and deploy a public app.

```sh
supabase db push --remote="$PROJECT_REF"
SUPABASE_EXPERIMENTAL_COMPUTE_ENABLED=true supabase compute push brain-dump --remote="$PROJECT_REF"
```

The checked-in scope grants the service only `SUPABASE_URL` and `SUPABASE_ANON_KEY`. The platform provides these project values. The public configuration endpoint returns only the project URL, public key, and whether AI is enabled. Both a gateway URL under `/compute/v1/brain-dump/` and a gateway that strips that prefix are supported. The HTML sets the same-origin base path to `/compute/v1/brain-dump/` so relative assets and API calls also work when a saved app URL has no trailing slash. The local runner serves this prefix too.

## Optional AI organization

Manual task entry always works. AI organization requires a registered account and an explicit owner allowlist. Find that account's user UUID in Supabase Authentication and add these server environment values to your private environment file.

```dotenv
OPENAI_API_KEY=<your-openai-project-key>
BRAIN_DUMP_OWNER_ID=<registered-user-uuid>
```

For local use, restart the same `node --env-file=.env.local scripts/serve.mjs` command. For Compute, first change only the `secrets_scope` value in `supabase/config.toml` to the following list.

```toml
secrets_scope = ["SUPABASE_URL", "SUPABASE_ANON_KEY", "OPENAI_API_KEY", "BRAIN_DUMP_OWNER_ID"]
```

Create a private file outside `supabase/compute/` containing only `OPENAI_API_KEY` and `BRAIN_DUMP_OWNER_ID`. Set `AI_ENV_FILE` to its absolute path. Use an empty working directory for `secrets set` so project configuration cannot add unrelated secrets to the request, then redeploy from this sample directory.

```sh
AI_ENV_FILE='/absolute/path/to/private-ai.env'
SECRETS_WORKDIR="$(mktemp -d)"
supabase secrets set --workdir "$SECRETS_WORKDIR" --env-file "$AI_ENV_FILE" --remote="$PROJECT_REF" --yes
rmdir "$SECRETS_WORKDIR"
SUPABASE_EXPERIMENTAL_COMPUTE_ENABLED=true supabase compute push brain-dump --remote="$PROJECT_REF"
```

Project secrets can be available to other project services. Keep the scope explicit and avoid sharing this OpenAI key with unrelated workloads. The server verifies each Supabase session directly with Auth and permits only the configured non-guest owner. Other registered users may see the AI action but receive a clear access error.

Only the submitted draft and today's date are sent to OpenAI using `gpt-4.1-mini`, with response storage disabled. Account details and existing tasks are not sent. Review suggestions before saving them. Each request accepts at most 3,000 characters and returns at most 20 tasks. The server allows one generation at a time and five attempts per minute per running instance. These limits reset when the service restarts and are not a project spending cap. Set a budget and usage alerts on your OpenAI project before enabling AI.

Task titles are limited to 200 characters. Priority is low, medium, or high, and due dates are optional. For account access, the browser downloads the pinned Supabase JavaScript client `@supabase/supabase-js@2.104.1` from `https://esm.sh`. The app writes cloud tasks directly to Supabase under the signed-in user's session. The service does not log drafts, tokens, or request bodies. Your hosting provider and API providers may retain their own operational records. Local storage and cloud sessions remain accessible to people using the same browser profile.

## Checks

Run the automated checks from this directory.

```sh
node --test tests/*.test.mjs
```

Server tests mock Auth and OpenAI and never write to a remote project. They cover public credential filtering, both gateway paths, filesystem boundaries, owner checks, request limits, structured AI output, and safe failures.
