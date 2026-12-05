# LLM and agent consumption surface

How `apps/docs` exposes machine-readable content and how that relates to
`apps/www`. For markdown export fidelity and agent onboarding pages, see
[`llm-agent-parity.md`](./llm-agent-parity.md). For the markdown export
pipeline itself, see [`app-map.md`](./app-map.md) "The two pipelines."

Verified at: 3089aa3f67 (2026-11-25).

**Verify against live code** — several pieces here span two apps and
change independently.

## Scope boundary

| App             | Role                                                                                                               |
| --------------- | ------------------------------------------------------------------------------------------------------------------ |
| **`apps/docs`** | Produces markdown exports, serves per-guide `.md`, reference static files, GraphQL search, agent onboarding guides |
| **`apps/www`**  | Serves discovery indexes (`/llms.txt`, `/llms-full.txt`) and product-page `.md` negotiation                        |

`llms.txt` is **not** a route in `apps/docs`. It is assembled at runtime
by `apps/www/app/llms.txt/route.ts`, which fetches the generated docs
`sitemap.md` via `fetchDocsMarkdown('sitemap.md')` and combines it with
product links and `AGENT_RESOURCES`. The route does not read the docs
source directories.

### Key source files

| What                  | Monorepo path                                    | Public URL (prod)                                 |
| --------------------- | ------------------------------------------------ | ------------------------------------------------- |
| `llms.txt` route      | `apps/www/app/llms.txt/route.ts`                 | `https://supabase.com/llms.txt`                   |
| `llms-full.txt` route | `apps/www/app/llms-full.txt/route.ts`            | `https://supabase.com/llms-full.txt`              |
| Guide proxy           | `apps/docs/proxy.ts`                             | Negotiates markdown, rewrites to guides-md        |
| WWW proxy             | `apps/www/proxy.ts`                              | Product-page markdown negotiation                 |
| Negotiation logic     | `packages/common/markdown-negotiation.ts`        | Shared by both proxy files                        |
| Guides markdown API   | `apps/docs/app/api/guides-md/[...slug]/route.ts` | Reads `public/markdown/guides/` at runtime        |
| Markdown manifest     | `apps/docs/public/markdown/manifest.json`        | Slugs eligible for `.md` negotiation              |

## Build outputs → serving paths

```mermaid
flowchart TB
  subgraph docsApp ["apps/docs build"]
    GM["build:guides-markdown"]
    RM["build:reference-markdown"]
    GZ["build:gz-archive"]
    GM --> outGuides["public/markdown/guides/"]
    RM --> outRef["public/markdown/reference/"]
    GZ --> tarball["public/docs.tar.gz"]
  end

  subgraph docsServe ["apps/docs runtime"]
    mw["proxy.ts"]
    guidesMd["api/guides-md"]
    crawlers["api/crawlers"]
    gql["api/graphql searchDocs"]
    mw --> guidesMd
  end

  subgraph wwwApp ["apps/www"]
    llmsTxt["/llms.txt"]
    llmsFull["/llms-full.txt"]
  end

  outGuides --> guidesMd
  outGuides --> llmsFull
  outRef --> llmsFull
  outGuides --> llmsTxt
  gql --> guidesMd
```

## Entry points

| URL                                      | Owner       | Source                                                                                        |
| ---------------------------------------- | ----------- | --------------------------------------------------------------------------------------------- |
| `/llms.txt`                              | `apps/www`  | `app/llms.txt/route.ts` — index of guide sections + reference links                           |
| `/llms-full.txt`                         | `apps/www`  | `app/llms-full.txt/route.ts` — concatenated guides + reference + product overviews            |
| `/docs/guides/<path>.md`                 | `apps/docs` | Proxy → `app/api/guides-md/[...slug]/route.ts` reads `public/markdown/guides/`                |
| `/docs/markdown/reference/<lib>.md`      | `apps/docs` | Static file from `public/markdown/reference/` (build output)                                  |
| `/docs/docs.tar.gz`                      | `apps/docs` | `internals/generate-gz-archive.ts` tarballs all of `public/markdown/`                         |
| `/docs/api/graphql` (`searchDocs`)       | `apps/docs` | Vector search over embedded doc sections — see [`llm-agent-parity.md`](./llm-agent-parity.md) |
| `/docs/reference/<sdk>/<section>` (bots) | `apps/docs` | `isbot()` → `app/api/crawlers/route.ts` (simplified HTML, not markdown)                       |

## Audience routing (humans vs agents vs crawlers)

Every guide exists in two forms from the same MDX source:

| Form         | Produced by                                                          | Served to                            |
| ------------ | -------------------------------------------------------------------- | ------------------------------------ |
| **HTML**     | Live MDX render (`partialsRemark`, React components)                 | Humans in a browser                  |
| **Markdown** | Prebuild (`generate-guides-markdown.ts` → `public/markdown/guides/`) | Live-fetch agents and bulk downloads |

`apps/docs/proxy.ts` is the bouncer for guide requests. It calls
`negotiateMarkdown()` from `packages/common/markdown-negotiation.ts` and
checks `public/markdown/manifest.json` before serving markdown.

```mermaid
flowchart TD
  req[Guide request] --> variant{Manifest contains slug?}
  variant -->|no| pass[Pass negotiation]
  variant -->|yes| mdSuffix{URL ends in .md?}
  mdSuffix -->|yes| rewrite["Rewrite to /api/guides-md/..."]
  mdSuffix -->|no| accept{Accept decision}
  accept -->|markdown| rewrite
  accept -->|pass| html[Serve HTML page]
  accept -->|not-acceptable| reject[406 Not Acceptable]
  rewrite --> file["Read public/markdown/guides/..."]
```

### Who gets what

| Audience                                 | Typical request                                         | Format   | Notes                                                                           |
| ---------------------------------------- | ------------------------------------------------------- | -------- | ------------------------------------------------------------------------------- |
| **Human (browser)**                      | `/docs/guides/.../nextjs`                               | HTML     | Default — no special headers                                                    |
| **Live-fetch agent**                     | `/docs/guides/.../nextjs.md` or `Accept: text/markdown` | Markdown | Explicit request; no User-Agent negotiation                                     |
| **SEO bot** (Googlebot)                  | Guide URL                                               | HTML     | Default without an explicit markdown request; reference bot routing is separate |
| **Training crawler** (GPTBot, ClaudeBot) | Guide URL                                               | HTML     | Default without an explicit markdown request; governed by `robots.txt`          |
| **Bulk ingest**                          | `/llms-full.txt`, `/docs/docs.tar.gz`                   | Markdown | Reads prebuilt `public/markdown/` files                                         |

Humans see interactive UI (copy buttons, styled panels). Agents and bulk
tools read the pre-generated `.md` transcript — not the live HTML DOM.

### Agent discovery

Agents that don't know a specific URL can start from:

- `/llms.txt` — section index with links to `.md` paths
- `/llms-full.txt` — concatenated guides + reference + product overviews
- `rel="alternate" type="text/markdown"` on each guide page
  (`GuidesMdx.utils.tsx` → `${BASE_PATH}${pathname}.md`)
- The docs root layout's HTML discovery directive (`LLMS_TXT_DIRECTIVE_HTML`)
  links to `https://supabase.com/docs/llms.txt`.

## Content negotiation

Shared logic lives in `packages/common/markdown-negotiation.ts`, used by
both `apps/docs/proxy.ts` and `apps/www/proxy.ts`.

For routes with a markdown variant, markdown is served when:

- The URL ends in `.md`.
- The Accept header favors markdown over HTML, or ties with an explicit
  markdown or `text/*` media range and nonzero quality.

No Accept header or a bare `*/*` defaults to HTML. An Accept header
rejecting both representations returns 406. There is deliberately no
User-Agent detection for markdown negotiation (#47770), because
UA-dependent responses are unsafe on UA-blind CDN caches. Crawler
access is governed separately by `robots.txt`, and reference-page bot
routing is independent of markdown negotiation.

On guides, negotiated requests rewrite to `/api/guides-md/<slug>`.
Each guide page advertises its markdown alternate in metadata via
`GuidesMdx.utils.tsx` (`text/markdown` → `${BASE_PATH}${pathname}.md`).

404 responses from `guides-md` are also markdown and include
`searchDocs` suggestions — useful when an agent fetches a stale URL.

## Bulk vs per-page retrieval

| Strategy                            | Best for                                          |
| ----------------------------------- | ------------------------------------------------- |
| `/llms.txt`                         | Discovering available sections and reference libs |
| `/llms-full.txt`                    | One-shot full ingest                              |
| `/docs/docs.tar.gz`                 | Offline/batch ingest of all generated markdown    |
| `/docs/guides/<path>.md`            | Single guide page                                 |
| `/docs/markdown/reference/<lib>.md` | Single reference lib export                       |

Reference pages do **not** use the same `Accept: text/markdown`
negotiation as guides. Reference markdown comes from the static export
and `llms-full.txt`, not from proxy negotiation.

## Related

- [`llm-agent-parity.md`](./llm-agent-parity.md) — two-pipeline fidelity,
  search caveat, agent onboarding pages, in-flux wiring.
- [`app-map.md`](./app-map.md) — two-pipeline model, directory layout.
- [`build-pipeline.md`](./build-pipeline.md) — turbo tasks that
  produce markdown exports and the tarball.
- [`docs-app-direction.md`](./docs-app-direction.md) — one-to-one
  markdown fidelity goal.
- [`known-issues.md`](./known-issues.md) — reference page length,
  search fragility.
