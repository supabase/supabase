# PROTOTYPE: how far can the style guide shrink before compliance drops?

Throwaway work for [DOCS-1942](https://linear.app/supabase/issue/DOCS-1942). Don't merge this branch.

**Verdict:** Compliance held all the way down to a 559-word rule sheet, 200-word template checklists, and a linter, which cuts the guide tokens a run reads by 86%. It dropped only when the guide and linter were both removed. The linter and the templates carry most of the compliance, so the project is worth doing, and it should treat "guide plus linter" as one change.

## The ladder

Each variant was run twice on the same page. Guide tokens include linter output. Mechanical rules are out of 31 and judgment rules out of 24.

| Variant | What the agent gets | Guide words on disk | Guide tokens per run | Context at last turn | Mechanical | Opus judge | Sonnet judge |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Original page | n/a | n/a | n/a | n/a | 17 | 4.5 | 5.5 |
| Baseline (4 runs) | Full guide | 21,984 | 19,990 | 175,474 | 29.8 | 20.6 | 20.6 |
| v1 trimmed | First paragraph, tables, one example; linter v1 | 18,622 | 14,678 (−27%) | 168,438 | 30 | 20.5 | 22.5 |
| v2 one-liners | Heading plus first sentence per section; linter v2 | 13,031 | 9,527 (−52%) | 160,341 | 31 | 22.5 | 23.5 |
| v3 rule sheet | One `RULES.md` of bullets, 15-word word list, condensed templates | 8,506 | 10,286 (−49%) | 168,361 | 31 | 21.5 | 22.5 |
| o1 on demand | v3 index with "more" links to full sections | 20,494 | 16,026 (−20%) | 176,632 | 31 | 22.5 | 23.0 |
| v3d distilled | Model-distilled 2,952-word rule sheet, 200-word templates | 4,426 | 6,508 (−67%) | 157,641 | 31 | 22.0 | 22.0 |
| v4 lint only | Linter plus full templates, no prose rules | 8,441 | 6,157 (−69%) | 161,542 | 31 | 22.5 | 22.5 |
| **v6 micro** | **559-word rule sheet, 200-word templates, linter** | **2,033** | **2,761 (−86%)** | **148,323** | **31** | **22.0** | **22.0** |
| v5 none | A README that points at Google style; no linter | 21 | 47 | 138,103 | 24 | 13.5 | 14.5 |

The two judges agree exactly on 86% of 276 scores and never differ by more than one point. The anchor pages scored the same in both judge batches, within a point.

## Where it breaks

Judgment rules, mean of both judges, out of 2:

| Rule | Baseline | v4 lint only | v6 micro | v5 none |
| --- | --- | --- | --- | --- |
| J2 follows the page template | 0.8 | 2.0 | 2.0 | **0.0** |
| J3 lead-ins before lists and code | 1.9 | 2.0 | 1.8 | **0.5** |
| J4 procedures as numbered steps | 1.0 | 2.0 | 2.0 | **0.5** |
| J5 admonitions used sparingly | 2.0 | 2.0 | 2.0 | **1.0** |
| J8 link text and targets | 1.4 | 1.3 | 1.0 | 1.0 |
| J11 placeholder format | 2.0 | 1.5 | 1.5 | **0.0** |

- **What v5 lost:** the template, lead-ins, procedures, admonitions, and placeholders. The mechanical rules it failed were link origin, lowercase SQL, placeholder format, lead-ins, the frontmatter description, and placeholder headings. Each maps to a linter rule or a template.
- **What the small variants lost:** a little on links (J8) and placeholders (J11). Both are close to linter rules already. v3d scored low on procedures (J4, 0.5), while v6, with less text, scored 2. That looks like run noise.
- **Why baseline scores below the small variants:** baseline never added the tutorial's `Result`, `Next steps`, or `timeEstimate`, because the skill counts them as additions. The template linter pushed every linted variant to add them.

## Findings

- **Prose rules mostly duplicate the linter.** v4, with no prose rules at all, scored the same as baseline or higher on every judgment rule except J8 and J11.
- **On-demand loading didn't save tokens.** Agents in o1 opened about 10 section files each and read 16k tokens, close to v1.
- **The guide is a small part of a run's context.** Cutting 17k guide tokens took about 27k off the last turn's context, because the skill, repeated page reads, and six screenshot reads dominate. A cheaper skill matters as much as a cheaper guide.
- **The linter has a cost.** Agents guessed `timeEstimate: 30` and added content to satisfy the template rules. A linter that demands sections should say when to leave them out.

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
