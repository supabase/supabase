# LLM and agent consumption surface

How `apps/docs` exposes machine-readable content and how that relates to
`apps/www`. For markdown export fidelity and agent onboarding pages, see
[`llm-agent-parity.md`](./llm-agent-parity.md). For the markdown export
pipeline itself, see [`app-map.md`](./app-map.md) "The two pipelines."

Verified at: 6a5bfe30cb (2026-12-14).

**Verify against live code** — several pieces here span two apps and
change independently.

## Scope boundary

| App             | Role                                                                                                               |
| --------------- | ------------------------------------------------------------------------------------------------------------------ |
| **`apps/docs`** | Produces markdown exports, serves per-guide `.md`, reference static files, GraphQL search, agent onboarding guides |
| **`apps/www`**  | Serves discovery indexes (`/llms.txt`, `/llms-full.txt`) and product-page `.md` negotiation                        |

`llms.txt` is **not** a route in `apps/docs`: `/docs/llms.txt` redirects to
`/llms.txt`. The www route handler builds it on each request. It fetches
the docs root index (`/docs/markdown/sitemap.md`) from the docs deployment
and adds product overviews, pricing, and agent resources.

The docs root index links one index per docs area at
`/docs/llms/<area>.txt`: each guide section, each SDK version, the CLI,
and the Management API. Each area index lists every sitemap page in that
area. `build:markdown-sitemap` writes both from `getSitemapPages()`, the
same page list as `sitemap.xml`, so the root stays small and the indexes
can't drift from the sitemap. The area indexes are `.txt` because AFDocs
walks only `.txt` links as nested indexes.

### Key source files

| What                  | Monorepo path                                      | Public URL (prod)                                    |
| --------------------- | -------------------------------------------------- | ---------------------------------------------------- |
| `llms.txt` route      | `apps/www/app/llms.txt/route.ts`                   | `https://supabase.com/llms.txt`                      |
| `llms-full.txt` route | `apps/www/app/llms-full.txt/route.ts`              | `https://supabase.com/llms-full.txt`                 |
| Docs index generator  | `apps/docs/internals/generate-markdown-sitemap.ts` | `/docs/markdown/sitemap.md`, `/docs/llms/<area>.txt` |
| Guide proxy           | `apps/docs/proxy.ts`                               | Negotiates markdown, rewrites to guides-md           |
| WWW proxy             | `apps/www/proxy.ts`                                | Product-page markdown negotiation                    |
| Negotiation logic     | `packages/common/markdown-negotiation.ts`          | Shared by both proxy files                           |
| Guides markdown API   | `apps/docs/app/api/guides-md/[...slug]/route.ts`   | Reads `public/markdown/guides/` at runtime           |
| Markdown manifest     | `apps/docs/public/markdown/manifest.json`          | Slugs eligible for `.md` negotiation                 |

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
| `/llms.txt`                              | `apps/www`  | `app/llms.txt/route.ts` — embeds the docs root index, links one index per docs area           |
| `/docs/llms/<area>.txt`                  | `apps/docs` | Static file from `public/llms/` — every page in one guide section or reference                |
| `/llms-full.txt`                         | `apps/www`  | `app/llms-full.txt/route.ts` — concatenated guides + reference + product overviews            |
| `/docs/guides/<path>.md`                 | `apps/docs` | Proxy → `app/api/guides-md/[...slug]/route.ts` reads `public/markdown/guides/`                |
| `/docs/markdown/reference/<lib>.md`      | `apps/docs` | Static file from `public/markdown/reference/` (build output)                                  |
| `/docs/docs.tar.gz`                      | `apps/docs` | `internals/generate-gz-archive.ts` tarballs all of `public/markdown/`                         |
| `/docs/api/graphql` (`searchDocs`)       | `apps/docs` | Vector search over embedded doc sections — see [`llm-agent-parity.md`](./llm-agent-parity.md) |
| `/docs/reference/<sdk>/<section>` (bots) | `apps/docs` | `isbot()` → `app/api/crawlers/route.ts` (simplified HTML, not markdown)                       |

Homepage alternate link points agents at the full dump:
`https://supabase.com/llms-full.txt` (`apps/docs/app/page.tsx`).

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
  req[Guide request] --> mdSuffix{URL ends in .md?}
  mdSuffix -->|yes| markdown[Serve markdown]
  mdSuffix -->|no| agentUA{Live-fetch agent UA?}
  agentUA -->|yes| markdown
  agentUA -->|no| accept{Accept prefers markdown?}
  accept -->|yes| markdown
  accept -->|no| html[Serve HTML page]
  markdown --> rewrite["Rewrite to /api/guides-md/..."]
  rewrite --> file["Read public/markdown/guides/..."]
```

### Who gets what

| Audience                                 | Typical request                                                                  | Format   | Notes                                                                                |
| ---------------------------------------- | -------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------ |
| **Human (browser)**                      | `/docs/guides/.../nextjs`                                                        | HTML     | Default — no special headers                                                         |
| **Live-fetch agent**                     | Same URL with `Claude-User`, `ChatGPT-User`, `PerplexityBot`, or `Claude-Web` UA | Markdown | Auto-negotiated even without `.md` suffix                                            |
| **Live-fetch agent**                     | `/docs/guides/.../nextjs.md` or `Accept: text/markdown`                          | Markdown | Explicit request                                                                     |
| **SEO bot** (Googlebot)                  | Guide URL                                                                        | HTML     | Same page humans see; `isbot()` markdown rewrite applies only to **reference** pages |
| **Training crawler** (GPTBot, ClaudeBot) | Guide URL                                                                        | HTML     | Allowed by `robots.txt` but **not** given alternate markdown — avoids cloaking       |
| **Bulk ingest**                          | `/llms-full.txt`, `/docs/docs.tar.gz`                                            | Markdown | Reads prebuilt `public/markdown/` files                                              |

Humans see interactive UI (copy buttons, styled panels). Agents and bulk
tools read the pre-generated `.md` transcript — not the live HTML DOM.

### Agent discovery

Agents that don't know a specific URL can start from:

- `/llms.txt` — links one index per docs area; guide entries link `.md`,
  reference entries link HTML
- `/llms-full.txt` — concatenated guides + reference + product overviews
- `rel="alternate" type="text/markdown"` on each guide page
  (`GuidesMdx.utils.tsx` → `${BASE_PATH}${pathname}.md`)
- Docs homepage alternate → `https://supabase.com/llms-full.txt`

## Content negotiation

Shared logic lives in `packages/common/markdown-negotiation.ts`, used by
both `apps/docs/proxy.ts` and `apps/www/proxy.ts`.

Markdown is served when:

- The URL ends in `.md`
- `Accept: text/markdown` wins over HTML (q-value comparison)
- The user-agent matches **live-fetch agents**: `Claude-User`,
  `Claude-Web`, `ChatGPT-User`, `PerplexityBot`

Training crawlers (`GPTBot`, `ClaudeBot`, etc.) are **not** given
alternate markdown — they are governed by `robots.txt` to avoid
cloaking penalties.

On guides, negotiated requests rewrite to `/api/guides-md/<slug>`.
Each guide page advertises its markdown alternate in metadata via
`GuidesMdx.utils.tsx` (`text/markdown` → `${BASE_PATH}${pathname}.md`).

404 responses from `guides-md` are also markdown and include
`searchDocs` suggestions — useful when an agent fetches a stale URL.

## Bulk vs per-page retrieval

| Strategy                            | Best for                                       |
| ----------------------------------- | ---------------------------------------------- |
| `/llms.txt`                         | Finding any page through its area index        |
| `/llms-full.txt`                    | One-shot full ingest                           |
| `/docs/docs.tar.gz`                 | Offline/batch ingest of all generated markdown |
| `/docs/guides/<path>.md`            | Single guide page                              |
| `/docs/markdown/reference/<lib>.md` | Single reference lib export                    |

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
