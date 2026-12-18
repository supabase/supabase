# Choose your components

Once you know what kind of information you have, this is the catalog of forms it can
take. Each entry leads with when the component is warranted, then its syntax.

| If you're deciding                                       | Read                                          |
| -------------------------------------------------------- | --------------------------------------------- |
| Which form the information should take                   | [Choosing a component](#choosing-a-component) |
| How to handle admonitions, emphasis, headings, and lists | [Text](#text)                                 |
| How to write steps, code, and tabs                       | [Steps and code](#steps-and-code)             |
| How to show structured data or a diagram                 | [Data and diagrams](#data-and-diagrams)       |
| How to add an image or a video                           | [Media](#media)                               |
| How to link out or list related pages                    | [Navigation](#navigation)                     |
| Which constructs to leave out                            | [Don't use these](#dont-use-these)            |

## Choosing a component

Start from the information type, per [`03-page-structure.md`](./03-page-structure.md).

| You have                                          | Reach for                                          |
| ------------------------------------------------- | -------------------------------------------------- |
| Actions the reader performs in order              | A [procedure](#procedures)                         |
| A stage-by-stage explanation                      | Prose, or a when/then [table](#tables)             |
| The parts of something                            | A [table](#tables) or a [diagram](#diagrams)       |
| How systems connect, or a flow across them        | A [diagram](#diagrams)                             |
| A warning or a rule the reader must not miss      | An [admonition](#admonitions)                      |
| A definition or an idea                           | Prose, a [list](#lists), or a [diagram](#diagrams) |
| Alternative instructions per platform or language | [Tabs](#tabs)                                      |
| A curated set of links on an index page           | A [content listing](#content-listings)             |

## Text

### Admonitions

#### Use an admonition for information a reader might otherwise miss

Reach for one when missing the information would change the outcome of the task. Use
one to separate helpful but optional guidance from the main flow. Don't
use one for information that belongs in the main explanation or procedure. They
highlight important information and get less effective when overused, so don't stack
them or use them as decoration.

#### Begin every admonition with its impact and purpose: the "so what."

Use the first sentence to tell the reader why the information matters: what could
happen, what changes, or what benefit they gain. Add background or instructions after
the impact is clear.

- **Recommended**: `Deleting this project permanently removes its database and backups. Export any data that you want to keep before you continue.`
- **Not recommended**: `Before you continue, there are a few things that you should know about project deletion.`

#### Don't restate an admonition in the body text

An admonition and the paragraph next to it should cover distinct points. A risk stated
twice reads as an editing mistake and trains readers to skip the box.

| Type          | Use for                                                             |
| ------------- | ------------------------------------------------------------------- |
| `danger`      | Data loss, exposed data, or another severe, hard-to-reverse outcome |
| `deprecation` | A deprecated feature or behavior                                    |
| `caution`     | Bugs, failed operations, or unexpected results, short of `danger`   |
| `note`        | A prerequisite, constraint, or clarification that carries no risk   |

### Emphasis

#### Use bold, italics, and code for distinct purposes

Don't use them interchangeably or to add visual emphasis alone.

| Format    | Use for                                                         |
| --------- | --------------------------------------------------------------- |
| **Bold**  | A UI label, a term the reader must not miss, or an inline label |
| _Italics_ | A new term on first definition, or a title                      |
| `Code`    | Anything typed, copied, or read literally by the system         |

Bold covers the controls a reader interacts with, such as buttons, menu items, and
field names: `Click **Save**.` It also marks a term they can't afford to skip, as in
`**Never** commit your service role key.` The third case is the label opening a
paragraph or list item, as in `**Recommended**:`.

#### Name a control by its label

An icon has no accessible name a reader can match against what you wrote. Write `Click
**Notifications**` rather than `Click the bell icon`.

### Headings

#### Format headings in sentence case

_Linted: `sentence-case`. See [Lint the page](./README.md#lint-the-page)._

#### Put at least one sentence under every heading

_Linted: `text-under-heading`. See [Lint the page](./README.md#lint-the-page)._

### Lists

#### Choose the list type by whether order matters

Use an ordered list for steps taken in sequence, and an unordered list when order
doesn't matter. Use Arabic numerals (`1`, `2`, `3`) for ordered lists and dashes (`-`)
for unordered lists.

#### Introduce every list with a lead-in sentence

Put a complete sentence directly before every list that says what the list holds. A
heading or a bold label, such as `**Solution:**`, is not a lead-in. A reader who lands on
the list, or an agent reading the markdown export, needs the sentence to know what the
items are.

- **Recommended**: `**Solution:** Try each of the following:`
- **Not recommended**: `**Solution:**` followed directly by the list

#### Point forward to a list with _the following_

When a sentence refers to a list but another sentence sits between it and the list, use
_the following_. _These_ reads as pointing back at something already on the page, so the
reader can't tell which items it means. When the referring sentence is directly before
the list, either word works.

- **Recommended**: `To open Supabase Studio, start from either of the following tabs. Each one opens a different page in Supabase:`
- **Recommended**: `Start from either of these tabs:`
- **Not recommended**: `To open Supabase Studio, start from either of these tabs. Each one opens a different page in Supabase:`

#### Prefer a paragraph to a single-item list

_Linted: `single-item-list`. See [Lint the page](./README.md#lint-the-page)._

#### Don't nest lists more than two deep

### Don't use these

#### Blockquotes

_Linted: `no-blockquote`. See [Lint the page](./README.md#lint-the-page)._

#### Footnotes

Put the information in the sentence, or in a linked section when it's substantial enough
to need one.

#### Expandable content

For optional detail
the reader can skip, such as a long walkthrough or reference table, use an HTML native
`<details>` element with a `<summary>`. Don't hide content the reader needs to finish
the task.

```mdx
<details>
<summary>Install Postgres and psql</summary>

Content goes here, separated from the tags by blank lines.

</details>
```

## Steps and code

### Procedures

#### Use a procedure when a human or an agent must perform actions to reach an outcome

The format makes that expectation explicit.

- **Recommended**: `Next to Supabase, click **Manage**, then click **Open in Supabase**.`
- **Not recommended**: `Click **Manage** next to Supabase, then click **Open in Supabase**.`

#### Pair Dashboard steps with a terminal option

Agents can't use the Dashboard. For any change a reader makes there, also give a terminal
path, such as `psql`, the Supabase CLI, or the Management API. Put paths with separate
steps in [tabs](#tabs).

#### Name what a command changes

When a command changes something beyond its stated purpose, say so in the step. For
example, `supabase db reset` also deletes the data in the local database.

#### For every "run the following SQL" step

Paste this standard snippet before the SQL block:

```mdx
Run the following SQL using the [SQL Editor](/dashboard/project/_/sql) in the Supabase Dashboard or with `psql` over a direct connection. To connect with `psql`, see [Direct connection](/docs/guides/database/connecting-to-postgres#direct-connection).
```

### Code blocks

#### Model an example on the page's other examples

A new example, such as a code block or a table, uses the names, setup, and length of
the page's other examples, unless they break another rule in this guide. When the page
has none, follow the closest examples in the docs. Show the general rule that the text
teaches, not one reader's case.

#### Show a file that the reader copies in full

Show a file that the reader copies, such as a `_shared` module, in full, with a partial
or `$CodeSample`. A `// ...` stub won't run.

#### Keep code lines short so the reader doesn't scroll

Split long shell commands with `\`.

#### Prefer lowercase for SQL

_Linted: `lowercase-sql`. See [Lint the page](./README.md#lint-the-page)._

#### Write a placeholder in uppercase with a `YOUR_` prefix

Name the value the reader replaces, in `YOUR_UPPER_SNAKE_CASE`: `YOUR_TABLE`,
`YOUR_PROJECT_REF`. Skip angle and square brackets, which break shell, JSX, and SQL.
Say what to replace in the step that first uses it. For the project URL and keys, use
[`ProjectConfigVariables`](#show-the-readers-project-url-and-keys-with-projectconfigvariables)
instead.

- **Recommended**: `alter table YOUR_TABLE enable row level security;`
- **Not recommended**: `alter table <your-table> enable row level security;`

#### Pull code from a source file with `$CodeSample`

Use `<$CodeSample />` to show code from a real file rather than a copy that can drift.
Paths are relative to the `examples` directory unless you use an external GitHub source:

```mdx
<$CodeSample
path="/relative/path/from/examples/directory.ts"
lines={[[1, 3], [5, -1]]}
meta="name=display/path.ts"
/>
```

#### Group related files with `$CodeTabs`

Wrap two or more code blocks in `<$CodeTabs>` to show them as tabs:

``````mdx
<$CodeTabs>

`````js name=a.js

#### Make JavaScript and TypeScript compile so type hints show

JavaScript and TypeScript code blocks show type hints on hover. The whole block must
compile, so undefined variables or missing imports turn the hints off. Put setup code
above a `// ---cut---` line. The reader doesn't see it:

````mdx
```js

#### Show the reader's project URL and keys with `ProjectConfigVariables`

When a step needs the reader's project URL or API key, use `ProjectConfigVariables`. A
signed-in reader sees their own values:

```mdx
<ProjectConfigVariables variable="url" />
<ProjectConfigVariables variable="publishable" />
`````

### Tabs

#### Use tabs for alternative instructions across platforms or languages

The same task, done differently depending on the reader's stack. Don't use tabs for
sequential content or to hide information the reader needs either way. State a fact that
applies to every tab once, outside the tabs.

## Data and diagrams

### Tables

#### Use a table when each row shares the same set of attributes

A part and its description, a type and when to use it, an if and a then. A table with
one populated column is a list.

#### Introduce every table with a lead-in sentence

Put a complete sentence directly before every table that says what the rows hold. A
heading is not a lead-in. Not every screen reader announces that a table is coming, so a
reader can land in the first cell with no idea what the rows hold.

#### Don't merge cells

A merged cell breaks the row-and-column relationship a screen reader uses to read a
table, so the reader loses track of which heading applies. If the content needs merged
cells, it needs two tables.

### Diagrams

#### Use a diagram when the text explains how parts connect

Add a diagram when a passage explains how three or more components connect, or a
sequence of steps across systems, such as a request that goes from the client through
the pooler to Postgres. A reader gets that structure faster from a diagram than from a
long paragraph. Keep the prose as well, per the next rule.

#### Use a diagram to support the prose

A rendered diagram reaches fewer readers than the sentence next to it, so the text near
it has to carry the takeaway on its own. A reader using a screen reader, a reader on a
slow connection, and an agent reading the markdown export all depend on that sentence.

#### Every diagram needs `accTitle` and `accDescr`

_Linted: `diagram-a11y`. See [Lint the page](./README.md#lint-the-page)._

## Media

### Images

#### Use an image when the reader needs to recognize something on screen

A dashboard control that's hard to describe in words is the usual case. Upload images to
`apps/docs/public/img`.

#### Redact sensitive information

Remove API keys and any other secret visible in a screenshot before you upload it.

#### Write alt text that describes the image

A topic name is what the nearby heading already says. Describe what a reader who can't
see it would need: the labeled parts, the relationships between them, and any values it
carries.

#### Every image needs an `alt` attribute

_Linted: `image-alt`. See [Lint the page](./README.md#lint-the-page)._

#### Never put new information only in an image

Whatever the image shows has to also exist in the text, because a reader who can't see
it has no other source.

#### Don't use an image of text, code, or terminal output

Use real text, which can be read aloud, searched, copied, and translated.

### Videos

#### Include a video as a table of contents video

Don't place a video in the main text. Define it in the page frontmatter:

```yaml
---
tocVideo: 'rzglqRdZUQE'
---
```

## Navigation

### Links

#### Link selectively

Every link is a decision the reader has to make, so a page dense with them costs more
attention than it saves. When a term needs one sentence of explanation, write the
sentence instead of sending the reader away. Link the same destination once per page,
unless the page is long enough that a reader is unlikely to have seen the first one.

#### Write link text that describes the destination

Use the target's title, or a phrase that names what the reader gets. The text has to
make sense read on its own, because assistive technology can list every link on a page
out of context.

- **Recommended**: `For more information about policies, see [Row Level Security](/docs/guides/database/postgres/row-level-security).`
- **Not recommended**: `For more information about policies, [click here](/docs/guides/database/postgres/row-level-security).`
- **Not recommended**: `See [this guide](/docs/guides/database/postgres/row-level-security).`

#### Put the identifying words first, and keep the text short

Use the shortest span that still describes the destination: `see the [reference
section](/link)` rather than `[see the reference section](/link)`.

#### Never use a bare URL as link text

_Linted: `bare-url-link`. See [Lint the page](./README.md#lint-the-page)._

#### Introduce a link

Introduce a link so the reader always knows where the link goes and why it's relevant.

| Write                                        | When                                                           |
| -------------------------------------------- | -------------------------------------------------------------- |
| `See [Title].`                               | The sentence before already says why the link matters          |
| `For more information, see [Title].`         | The title says what the reader gets, and `See` reads as abrupt |
| `For more information about X, see [Title].` | The title alone doesn't say why the link matters here          |

- **Recommended**: ``The `anon` role handles requests from users who aren't signed in. See [Postgres roles](/docs/guides/database/postgres/roles).``
- **Recommended**: `For more information about policies, see [Row Level Security](/docs/guides/database/postgres/row-level-security).`
- **Not recommended**: `For more information about Row Level Security, see [Row Level Security](/docs/guides/database/postgres/row-level-security).`

#### Keep sentence punctuation outside the link

Write `see [Test your code](/link).` rather than `see [Test your code.](/link)`.

#### Say when a link does something the reader won't expect

A download, a new tab, or a jump within the page should be named in the link text or the
sentence around it.

#### Say when a link leaves Supabase docs

Name the destination in the sentence rather than relying on an icon: `refer to the Postgres
documentation on [row security
policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)`.

#### Don't include the `https://supabase.com` origin

_Linted: `link-origin`. See [Lint the page](./README.md#lint-the-page)._

#### Link to a section with its anchor

Within a page, name the section: `see the [Links](#links) section of this document`.
Across pages, append the anchor to the path:
`[Chunking](./03-page-structure.md#chunking)`. Anchors come from heading text, so
renaming a heading breaks every link to it. See [Headings](#headings).

### Partials

#### Reuse shared content with `$Partial`

If you copy the same content across files, put it in
[`apps/docs/content/_partials`](../content/_partials) and include it with `$Partial`:

```mdx
<$Partial path="path/to/file.mdx" variables={{ "substitute": "this" }} />
```

### Content listings

#### Use a content listing on an overview or index page

A content listing holds a curated set of links, such as "Get started", "Next steps",
"Examples", or "Resources". Place the component inline in the guide MDX:

```mdx
<ContentListings id="storage-get-started" />
```
``````
