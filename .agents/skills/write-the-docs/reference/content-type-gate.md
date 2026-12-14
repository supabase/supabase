# Content-type gate

Before drafting anything, classify the request against the real content types. `ask-the-docs`'s `app-map.md` "Content types" table covers `apps/docs`; for `/kb`, see `apps/kb/AGENTS.md`.

| Type                                 | Location                                                                                        | Written by this skill?                                                                                                                                                                                                                                                                                                                                    |
| ------------------------------------ | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Guide page**                       | `content/guides/`                                                                               | Yes. A person writes it as MDX. Pick the page type in [Choose a template](../../../../apps/docs/style-guide/03-page-structure.md#choose-a-template): explainer, how-to guide, quickstart, reference, or [troubleshooting](../../../../apps/docs/style-guide/templates/troubleshooting.md). Follow only that template. A how-to guide is the default case. |
| **Troubleshooting article in `/kb`** | `/kb/troubleshooting/`, fetched into `apps/kb/src/content/troubleshooting/` from a private repo | No. These articles go through an internal process, not direct contributions. See `apps/kb/README.md`.                                                                                                                                                                                                                                                     |
| **Generated reference**              | Generated from `spec/` (OpenAPI, SDK YAML, CLI config) → `features/docs/generated/**`           | **No.** Reference pages do not use the standard MDX path — see `ask-the-docs`'s `docs-app-direction.md` for why, and `management-api-reference.md` for the OpenAPI-specific spec → codegen → reference-page flow.                                                                                                                                         |
| **Federated**                        | External repos, pulled at build time                                                            | No — out of scope for this skill; see `ask-the-docs`'s `federated-docs.md`.                                                                                                                                                                                                                                                                               |
| **Knowledge base (`/kb`)**           | `apps/kb/src/content/guides/` and `apps/kb/src/content/faqs/`                                   | Yes, but not as `apps/docs` MDX. Use `/kb` when the answer depends on the user's stack, scale, or alternatives: comparisons, migration guides, buy-vs-build, applied how-tos. Plain GitHub-flavored Markdown with no components; frontmatter needs `title`, `description`, and `topics`. See `apps/kb/AGENTS.md`.                                         |

## What goes in `/docs` and what goes in `/kb`

`/docs` holds product facts: concepts, configuration, API and SDK usage, getting started. Supabase alone sets the answer. `/kb` holds content where the answer depends on the user's situation. Keep product facts (API signatures, config values, limits, pricing) in `/docs` only, and link to them from `/kb`. A launch can need both: a `/docs` guide for the feature, and a `/kb` comparison or migration guide. A fix for one symptom of a `/docs` feature, such as an error a reader hits when they follow a guide, is a guide page in `content/guides/` that follows the troubleshooting template. Troubleshooting articles under `/kb/troubleshooting/` are not written here. Link the `/docs` page to the `/kb` article when one exists.

## What to do when the ask is actually generated reference

A common trap: a ticket says "document the new `X` config option" or "add docs for the new API endpoint," which sounds like a normal doc-writing ask but is actually a spec change. If so:

1. Don't hand-draft an MDX reference page — it will diverge from or get silently overwritten by the next `generate-reference-markdown.ts` run.
2. Identify the correct spec source (`apps/docs/spec/` — OpenAPI, SDKSpec, ConfigSpec, or CLISpec depending on the surface).
3. Say explicitly in the handoff that the real fix is a spec/codegen change, not a docs PR from this skill, and point to `ask-the-docs` for the specific spec-editing workflow.

## When it's genuinely ambiguous

Some features span both — e.g. a new API endpoint (Generated reference) that also needs a task-oriented guide showing how to use it (Guide). In that case, split the work: flag the generated reference piece per above, and draft only the Guide-type piece here.
