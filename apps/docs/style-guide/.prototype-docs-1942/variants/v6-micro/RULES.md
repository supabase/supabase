The linter in [README](./README.md#lint-the-page) enforces mechanical rules.

## Voice

- Document what readers can observe, configure, or decide; omit internal mechanism.
- Keep sentences under 26 words.
- Delete `X, not Y` antitheses and closers that restate the paragraph.
- Write a separate sentence instead of a dash-bounded aside.
- Repeat a setting's name instead of `it`.
- Make the first sentence under a heading stand alone.
- Put the condition first: `To delete the document, click **Delete**.`
- Use parentheses only for acronyms, `(Optional)`, or short examples.

## Elements

- Add an admonition only when missing it changes the outcome; never stack or restate one.
- Set admonition `type` to `danger`, `deprecation`, `caution`, or `note`, and open with the consequence.
- Put a note essential to a step inside the procedure.
- Bold UI labels, italicize new terms, and code anything literal.
- Name a control by its label, never its icon.
- Never rename a heading that pages link to.
- Start each step with an imperative verb, location first, one action per step.
- Pair Dashboard steps with a `psql`, CLI, or Management API path, in tabs.
- State a command's side effects, such as `supabase db reset` deleting local data.
- Before every SQL block the reader runs, paste:

  ```mdx
  Run the following SQL using the [SQL Editor](/dashboard/project/_/sql) in the Supabase Dashboard or with `psql` over a direct connection. To connect with `psql`, see [Direct connection](/docs/guides/database/connecting-to-postgres#direct-connection).
  ```

- Show a file the reader copies in full with `<$CodeSample />`, never a `// ...` stub.
- Show project values with `<ProjectConfigVariables variable="url" />`.
- Never tab sequential content.
- Never merge table cells or use footnotes.
- Draw diagrams in `mermaid` with an `accDescr` naming nodes and relationships.
- Never put information only in an image.
- Link each destination once per page.
- Introduce a link with `See [Title].`
- Reuse repeated content with `$Partial`.

## Structure

- Choose one template from the following table; if none fits, ask the requester.

| Purpose            | Template                                          |
| ------------------ | ------------------------------------------------- |
| Learn a topic      | [explainer](./templates/explainer.md)             |
| Finish one task    | [how-to-guide](./templates/how-to-guide.md)       |
| Set up a framework | [quickstart](./templates/quickstart.md)           |
| Look up a value    | [reference](./templates/reference.md)             |
| Learn by building  | [tutorial](./templates/tutorial.md)               |
| Fix a problem      | [troubleshooting](./templates/troubleshooting.md) |

- Keep procedures out of explainers and background out of guides.
- Open a guide by naming what the reader can do and why.
- Keep `title` under 36 characters, imperative for tasks; never use `Overview` or gerunds.
- Write a 150–160 character `description`.
- Give procedures and concepts separate sections.
- Group procedures past six steps into phases.
- State the outcome after each procedure.
- Never write `coming soon` or mention tickets or unshipped features.

## Words

- **CLI**: _Supabase CLI_, then _CLI_.
- **dashboard**: _Supabase Dashboard_, never _console_.
- **paid plan**: _Pro Plan and above_.
- **Realtime**: Product capitalized; adjective _real-time_.
- **Multigres**: Not _MultiGres_.
- **dedicated pooler**, **shared pooler**: Lowercase.
- **vCPU**: Compute in _vCPUs_, not _cores_.
- **Supabase**: _Supabase Platform_.
- **client**: Never shorthand for _client library_.
- **user**: The reader's end users only.
- **log in**: Write _sign in_.
- **agent**: _AI agent_ on first ambiguous use.
- **deprecate**: Never to mean removed.
- **table name**: Specific names as code.
- **execute**: Write _run_.
