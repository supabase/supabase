# reference-beta skill

Teaches a coding agent to onboard a library, a CLI, or an HTTP API to the docs `reference-beta` route.

## Intention

The route renders reference pages from **one Markdown file per definition**: YAML frontmatter that holds the whole definition, plus optional notes. [`definition.schema.json`](../../../apps/docs/content/reference-beta/definition.schema.json) defines the frontmatter.

The skill ships no scripts. It gives the agent the rules to build two in **your** project, in the language the project already uses:

- **A generate script** that reads your source of truth (doc tool JSON, CLI command tree, or OpenAPI) and writes `docs/reference/definitions/<id>.md`.
- **A check script** that validates those files against the schema, which it fetches from `master` on every run. It runs on every pull request in your CI.

The agent also compares its output with the [current reference](https://supabase.com/docs/reference), so readers find the same groups and names. Don't edit the generated files by hand: fix the source comments or the generator, then run it again.

## Usage

In your project's repository (not this one), send a coding agent a prompt like this. The link makes the agent download the skill before it starts:

```text
Use the reference-beta skill to onboard this project to the docs reference-beta route. Download the skill first and follow it:
https://raw.githubusercontent.com/supabase/supabase/master/.agents/skills/reference-beta/SKILL.md

<one line about your source, see below>

1. Add a generate script that writes one definition per documented item to
   docs/reference/definitions, and a check script that validates them against
   the docs schema. Wire them up as `docs:reference-beta` and `docs:check`, and run
   `docs:check` in our CI on every pull request.
2. Compare the generated definitions with the current reference at
   https://supabase.com/docs/reference and list every mismatch with its cause.
3. Show me three generated files, and list the decisions I should review.

If the schema has no field for something, don't invent one: put it in the
description and tell me.
```

Replace the placeholder line with the one that fits your project:

- **Library:** "Our doc comments use `@category <name>` to mark a symbol as documented and set its category, plus `@subcategory`, `@param`, `@returns`, `@throws`, `@example` and `@deprecated`."
- **CLI:** "The source is the command tree from `<your CLI framework>`. Skip hidden commands."
- **HTTP API:** "The source is the OpenAPI document at `<path>`. Include operations that have a tag, and skip `x-internal: true`."

**Add your own criteria to the prompt.** The more specific you are, the fewer decisions the agent leaves for your review. For example:

- **Categories and subcategories:** how to choose them, such as "every symbol in `src/auth/` goes under Auth", or "keep the groups of the current reference".
- **Code comments:** which tags the agent may add to your source (such as `@category` and `@subcategory`), and which comments it must leave alone.
- **Naming conventions:** where the scripts live, what the files are called, and which commands run them.

The skill already requires the rest: fetching the schema on the fly, expanding types in full, and proving the check can fail. The agent hands back the scripts, the generated `definitions/` folder, the CI step, the comparison, and a list of decisions for you to review.

## More detail

[SKILL.md](./SKILL.md) has the full example prompt (including how to keep the current reference's groups), the schema rules, the field mapping for each project type, and the "Done when" checklist.
