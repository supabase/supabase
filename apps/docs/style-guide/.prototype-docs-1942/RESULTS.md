# PROTOTYPE: how far can the style guide shrink before compliance drops?

Throwaway work for [DOCS-1942](https://linear.app/supabase/issue/DOCS-1942). Don't merge this branch.

**Verdict:** Compliance held all the way down to a 559-word rule sheet, 200-word template checklists, and a linter, which cuts the guide tokens a run reads by 86%. It dropped only when the guide and linter were both removed. The linter and the templates carry most of the compliance, so the project is worth doing, and it should treat "guide plus linter" as one change. A harder page that had to be split into four held the same line: the 559-word rule sheet matched or beat the full guide, and removing the guide and linter dropped the judges' scores by about a third.

## The ladder

Each variant was run twice on the same page. Guide tokens include linter output. Mechanical rules are out of 31 and judgment rules out of 24.

| Variant           | What the agent gets                                               | Guide words on disk | Guide tokens per run | Context at last turn | Mechanical | Opus judge | Sonnet judge |
| ----------------- | ----------------------------------------------------------------- | ------------------- | -------------------- | -------------------- | ---------- | ---------- | ------------ |
| Original page     | n/a                                                               | n/a                 | n/a                  | n/a                  | 17         | 4.5        | 5.5          |
| Baseline (4 runs) | Full guide                                                        | 21,984              | 19,990               | 175,474              | 29.8       | 20.6       | 20.6         |
| v1 trimmed        | First paragraph, tables, one example; linter v1                   | 18,622              | 14,678 (−27%)        | 168,438              | 30         | 20.5       | 22.5         |
| v2 one-liners     | Heading plus first sentence per section; linter v2                | 13,031              | 9,527 (−52%)         | 160,341              | 31         | 22.5       | 23.5         |
| v3 rule sheet     | One `RULES.md` of bullets, 15-word word list, condensed templates | 8,506               | 10,286 (−49%)        | 168,361              | 31         | 21.5       | 22.5         |
| o1 on demand      | v3 index with "more" links to full sections                       | 20,494              | 16,026 (−20%)        | 176,632              | 31         | 22.5       | 23.0         |
| v3d distilled     | Model-distilled 2,952-word rule sheet, 200-word templates         | 4,426               | 6,508 (−67%)         | 157,641              | 31         | 22.0       | 22.0         |
| v4 lint only      | Linter plus full templates, no prose rules                        | 8,441               | 6,157 (−69%)         | 161,542              | 31         | 22.5       | 22.5         |
| **v6 micro**      | **559-word rule sheet, 200-word templates, linter**               | **2,033**           | **2,761 (−86%)**     | **148,323**          | **31**     | **22.0**   | **22.0**     |
| v5 none           | A README that points at Google style; no linter                   | 21                  | 47                   | 138,103              | 24         | 13.5       | 14.5         |

The two judges agree exactly on 86% of 276 scores and never differ by more than one point. The anchor pages scored the same in both judge batches, within a point.

## Where it breaks

Judgment rules, mean of both judges, out of 2:

| Rule                              | Baseline | v4 lint only | v6 micro | v5 none |
| --------------------------------- | -------- | ------------ | -------- | ------- |
| J2 follows the page template      | 0.8      | 2.0          | 2.0      | **0.0** |
| J3 lead-ins before lists and code | 1.9      | 2.0          | 1.8      | **0.5** |
| J4 procedures as numbered steps   | 1.0      | 2.0          | 2.0      | **0.5** |
| J5 admonitions used sparingly     | 2.0      | 2.0          | 2.0      | **1.0** |
| J8 link text and targets          | 1.4      | 1.3          | 1.0      | 1.0     |
| J11 placeholder format            | 2.0      | 1.5          | 1.5      | **0.0** |

- **What v5 lost:** the template, lead-ins, procedures, admonitions, and placeholders. The mechanical rules it failed were link origin, lowercase SQL, placeholder format, lead-ins, the frontmatter description, and placeholder headings. Each maps to a linter rule or a template.
- **What the small variants lost:** a little on links (J8) and placeholders (J11). Both are close to linter rules already. v3d scored low on procedures (J4, 0.5), while v6, with less text, scored 2. That looks like run noise.
- **Why baseline scores below the small variants:** baseline never added the tutorial's `Result`, `Next steps`, or `timeEstimate`, because the skill counts them as additions. The template linter pushed every linted variant to add them.

## Findings

- **Prose rules mostly duplicate the linter.** v4, with no prose rules at all, scored the same as baseline or higher on every judgment rule except J8 and J11.
- **On-demand loading didn't save tokens.** Agents in o1 opened about 10 section files each and read 16k tokens, close to v1.
- **The guide is a small part of a run's context.** Cutting 17k guide tokens took about 27k off the last turn's context, because the skill, repeated page reads, and six screenshot reads dominate. A cheaper skill matters as much as a cheaper guide.
- **The linter has a cost.** Agents guessed `timeEstimate: 30` and added content to satisfy the template rules. A linter that demands sections should say when to leave them out.

## Harder task: a page that needs splitting

The tutorial page above saturates: every linted variant scores close to the maximum. The harder test uses `platform/sso/multiple-providers.mdx`, a 2,400-word page with 11 top-level sections. It blends a concept, four use cases, two procedures, best practices, and five troubleshooting entries, so the template rules call for splitting it. The brief asked each run to align the page with the style guide and its templates, with approval to move content to new pages. Each variant ran twice. Judges scored all of a run's pages together against a 15-rule rubric, out of 30.

| Variant              | Pages    | Guide tokens     | Page rules | Split checks (of 8) | Opus judge | Sonnet judge |
| -------------------- | -------- | ---------------- | ---------- | ------------------- | ---------- | ------------ |
| Original page        | 1        | n/a              | 68%        | 2                   | 7.5        | 8.5          |
| Baseline, full guide | 4, 3     | 23,173           | 93%        | 6.5                 | 24.5       | 25.5         |
| v2 one-liners        | 4, 4     | 12,291 (−47%)    | 98%        | 6.5                 | 25.0       | 28.0         |
| v4 lint only         | 4, 4     | 7,077 (−69%)     | 99%        | 7                   | 27.5       | 26.5         |
| **v6 micro**         | **4, 4** | **3,715 (−84%)** | **98%**    | **7**               | **27.5**   | **26.5**     |
| v5 none              | 2, 2     | 54               | 88%        | 5                   | 15.5       | 21.0         |

- **The cliff holds on the harder page.** Every variant with templates and the linter split the page into the same four types: a how-to at the original URL, an explainer, a migration how-to, and a troubleshooting page. With no guide, each run split off one section and left the original page mixing types. Topic size (J12) fell from 1.5–1.8 to 0.5, and template fit (J2) fell from 1.5–2.0 to 0.5.
- **Condensed variants beat the full guide.** Baseline scored lowest of the guided variants on type separation (J9, 1.0). One baseline run left setup, best practices, and role patterns on one page.
- **Word-list consistency is the weak spot everywhere.** J10 scored 1.3 to 1.5 for every variant, guided or not. Judges flagged terms that drift between pages: `Dev` and `Development`, `IdP` spelled out again after its definition, `org` in one title.
- **Guided runs add facts.** Every guided variant scored 1.3 to 1.8 on "nothing invented" (J14), against 2.0 for the runs with no guide, which changed less. They added UI labels, plan requirements, and Verify steps. Agents checked most labels against the Studio source, but judges can't tell that from the page.
- **All runs found the same factual problems.** These include a per-organization ACS URL that contradicts the sibling Okta, Azure, and Google Workspace guides, and a migration step that adds a second IdP to an organization that allows one. Several runs fixed or flagged them, so these need a product owner's check before anyone ships a split.
- **Judges agree less on this task:** 74% exact and 99% within one point, against 86% on the tutorial.

### New checks

Linter v3 adds 13 rules to the 31 above, built from the word list, the templates, and the chunking section. On the original page it reports 143 findings and passes 4 of the 13 new rules. Every template's own example passes all 13.

- **Word list:** a table of 55 strict entries, such as `back-end`, `login`, `Supabase dashboard`, and `an SQL`, and 12 conditional ones, such as `should`, `once`, and `this is`. Bold UI labels are exempt. Twenty-nine spellings have cold fixes in `fix.mjs`.
- **Term consistency:** one casing per product name, one form per acronym (`IdP` or `IDP`), open or closed but not both (`web hook` and `webhook`), one placeholder name per value, short and long forms of one name (`Dev` and `Development`), and no spelled-out term after its abbreviation is defined.
- **Templates:** the checker guesses the page type and checks that template's required sections, order, title form, description length, intro, link reasons, and step counts. It checks all six templates.
- **Chunking:** six or fewer top-level sections, six or fewer subsections, steps, or bullets per group, four or fewer sentences per paragraph, no 250-word run of prose, and no H4 on templates that use only H2 and H3.
- **Type mixing:** troubleshooting headings outside a troubleshooting page, background sections on a how-to, and procedures past two steps on an explainer or reference page.
- **Split check** ([`split-check.mjs`](../lint/split-check.mjs)), run on all of a run's pages together: a split happened, the original URL survives, links go both ways, new pages have navigation entries, no paragraph repeats across pages, terms are consistent across pages, each page holds one type, and each page fits its template. It also reports how much of the original's vocabulary survives, but doesn't score it: good edits drop sample names and pseudo-headings on purpose, so neither word overlap nor fact tokens separate a cut from a loss. Judges score loss instead (J13).

## Method

- **Task:** `edit-the-docs` on `functions/examples/elevenlabs-transcribe-speech.mdx`. Each run was a fresh subagent with the same brief, in its own worktree on the variant's branch.
- **Variants:** built by [`variants.mjs`](./variants.mjs) from the v1 commit, one local branch each, named `docs/style-guide-prototype-<variant>`. The distilled and micro rule sheets are in [`variants/`](./variants/).
- **Tokens:** [`tokens.mjs`](./tokens.mjs) reads each run's transcript and counts a tool-result line as guide content when it matches a line from any variant's guide. Characters divided by 4. Raw numbers are in [`tokens.txt`](./tokens.txt).
- **Mechanical compliance:** the 31 rules in [`check.mjs`](../lint/check.mjs). v1 has 19; v2 adds present tense, exclamation marks, filler phrases, long parentheticals, first person plural, placeholder headings, list and table lead-ins, placeholder format, frontmatter description, gerund titles, and the tutorial template.
- **Judgment compliance:** 12 rules in [`judge2/RUBRIC.md`](./judge2/RUBRIC.md), scored 0–2 against the full guide. Opus and Sonnet judged two blind batches, with one run of each variant per batch and the original and `baseline-1` in both as anchors. The key is [`judge2/KEY.txt`](./judge2/KEY.txt).
- **Aggregate:** `node aggregate.mjs` rebuilds both tables.

## What the numbers don't show

- **Small sample:** one page and two runs per variant. A one-point judgment difference is noise.
- **No linter in baseline runs:** its mechanical score measures the agent alone, and v1 runs had only the 19-rule linter.
- **Hook confound:** a hook blocked many runs from writing back to their worktree, so they wrote the page to the scratchpad instead. Their scores are valid, but their context and output tokens include the retries.
- **The skill came from the main checkout,** not from each variant branch, so every run used the same skill text.
- **Linter quirks:** the fixer rewrites the root link to `[Supabase](/)`, and its placeholder names aren't always consistent.

## Files

- `runs/`: every run's final page, plus the original.
- `judge/`: round 1 rubric, key, and scores. `judge2/`: the ladder's.
- `variants/`: the hand-built rule sheets for v3d and v6.
- `trim.mjs`, `split.mjs`, `variants.mjs`: how each variant was built.
- `tokens.mjs`, `tokens.txt`, `aggregate.mjs`: the measurements.
- `split/`: the harder task. Every run's pages and `NAV.md`, the unedited page, the judges' rubric, key, and scores, and its own `aggregate.mjs`.
