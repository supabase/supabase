# Troubleshooting checklist

One searchable symptom per page.

```text
<opening, no heading>
## Overview               <- optional
## Diagnose
## Fix
## Verify
## Related resources
```

Exception, for several errors from one task:

```text
<opening, no heading>
## Errors
### <exact error message>
#### Causes or Cause and fix
#### Fix                 <- where it differs
#### Verify
## Related resources
```

Frontmatter:

- `title`: the symptom in the reader's words, uncapped, never `Troubleshooting <feature>`.
- `description`: one sentence, 150–160 characters, naming the symptom and the fix.
- `topics`: `Troubleshooting` plus the product area.
- `errors`: each visible `code` and `message`, exact; omit when no error.

Checklist:

- [ ] Opening, two to four sentences: exact error in a `text` block, cause, and fix linking `## Fix`.
- [ ] Diagnose: one H3 per check with a pasteable command, ending `### Read the result` table; `### Contact support` when needed.
- [ ] Fix: one H3 per cause, named for the action; warnings inside steps.
- [ ] Verify: numbered, naming the output that means it worked.
- [ ] Repeated H4s get unique IDs.
- [ ] Never open `This page explains why…` or name an H3 `Step 1`.
