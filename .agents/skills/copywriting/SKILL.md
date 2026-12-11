---
name: copywriting
description: Write or audit UI copy (buttons, labels, empty states, error messages, tooltips, form text) anywhere in the monorepo. Load before shipping or reviewing any user-facing text, including incidental buttons, toasts, dialogs, or validation messages.
---

# Copywriting

Source of truth: `apps/design-system/content/docs/copywriting.mdx`. Read it before writing or auditing UI copy. It covers voice and tone, buttons, error messages, empty states, confirmation dialogs, and capitalization (sentence case, title case, proper nouns).

## Microcopy principles

Apply these four checks to every string you ship:

1. **Situated to the current screen and known state**: Omit words already provided by surrounding headers, labels, or dialog context. When the current state is known, write the single direct statement instead of branching (`"If running: X. If stopped: Y."`). Avoid device- or layout-bound references (`"Hover over…"`, `"above"`).
2. **Plain user product language**: Describe outcomes in the user's terms. Never expose backend parameter names, HTTP status codes, implementation-history framing (`"Legacy behavior"`), or robotic status phrasing (`"Start requested"` → `"Starting…"`).
3. **Actionable self-serve next steps**: Give every warning, error, gated, or unavailable state a concrete next step or link. Avoid dead ends and do not make `"contact support"` the primary CTA when a self-serve action exists.
4. **Cross-surface lexical consistency**: Use identical action verbs across triggers, tooltips, confirmation dialogs, empty states, and toasts. Gate copy behind the same feature flags as the UI so disabled capabilities are never mentioned.

## Studio house rules

- **No solo em dashes (`—`)**: Split into separate sentences with a period.
- **Drop the `"Supabase"` prefix inside Studio**: Write `"Storage"`, `"Auth"`, or `"Pipelines"`, not `"Supabase Storage"`.
- **Surface naming**: Lowercase `"dashboard"`. Use `"branch"` instead of `"project"` on settings pages when viewing a branch.
- **E2E check**: When changing visible copy, grep `e2e/studio/` for the old string.
