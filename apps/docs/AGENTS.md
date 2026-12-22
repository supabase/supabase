# Supabase Docs

Next.js app router + MDX. Dev server: `pnpm dev:docs` → http://localhost:3001/docs (the bare `/` 404s).

## Style guide

`style-guide/` holds the docs style guide as plain markdown.

- `style-guide/README.md` — what the guide covers, how the files are ordered, and the external references it defers to
- `style-guide/WORD_LIST.md` — terminology; check it before drafting and again before opening a PR
- `style-guide/01-voice-and-tone.md` — person, tense, sentence length, brevity
- `style-guide/02-elements.md` — admonitions, code blocks, procedures, tabs, images
- `style-guide/03-page-structure.md` — document type, section grouping, chunking
- `style-guide/templates/` — one template per page type; pick it with Choose a template in `03-page-structure.md`

Load the file you need rather than the whole directory. No tool enforces the guide, so applying it is the author's job, or the skill's.

## Skills

Load these before working. `pm-the-docs`, `write-the-docs`, `edit-the-docs`, `ask-the-docs`, and `review-the-docs` back the docs authoring process. See `CONTRIBUTING.md` for which stage each covers. They apply the style guide above. For architecture questions (MDX pipeline, GraphQL endpoint, search embeddings, federated docs, build pipeline), `ask-the-docs` has the reference notes.

## Legacy search embeddings

The GraphQL Content API (`searchDocs`) reads `page` / `page_section` (and `_nimbus`), fed by `.github/workflows/search.yml` via `pnpm run embeddings`. This is separate from Search V2. Never run `embeddings*` scripts locally: they upsert into production and call OpenAI. New env vars these scripts read must be added to the `embeddings` task `passThroughEnv` in `turbo.jsonc`.

## Test requirements

Before running tests for `apps/docs`, ensure local Supabase is available and the DB is in a known state.

### Recommended sequence

```bash
pnpm supabase status
pnpm supabase start        # if not running
pnpm supabase db reset --local
pnpm run -F docs test:local:unwatch
```

### Notes

- Always reset the local DB before running docs tests to avoid state leakage.
- Prefer `test:local:unwatch` for non-watch CI-like runs. Append a path to run a single file: `pnpm run -F docs test:local:unwatch internals/internal-links.test.ts`.
- `pnpm test` (from `apps/docs`) wraps `test:local` in `supabase start` / `supabase stop`, but does not reset the DB and runs in watch mode, so it is not a substitute for the sequence above.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
