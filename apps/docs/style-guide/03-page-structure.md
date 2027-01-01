# How to structure a page

A well-structured document drastically reduces cognitive load. This document breaks down
how to segment information so it can be found at the right time and place.

| If you're deciding                                     | Read                                                          |
| ------------------------------------------------------ | ------------------------------------------------------------- |
| Which document type to write, and how big it should be | [Document types](#document-types)                             |
| Which template a page follows                          | [Choose a template](#choose-a-template)                       |
| What to put in a guide's frontmatter                   | [Write good frontmatter](#write-good-frontmatter)             |
| Which reader question a chunk answers                  | [Information types](#information-types)                       |
| How to order sections on the page                      | [Grouping sections](#grouping-sections)                       |
| How many items belong in one group                     | [Chunking](#chunking)                                         |
| How to open a long page and connect its sections       | [Navigation and glue](#navigation-and-glue)                   |
| How to keep a page from going stale                    | [Write timeless documentation](#write-timeless-documentation) |
| What to leave out of the repo                          | [Keep internal context out](#keep-internal-context-out)       |

## Document types

Supabase docs contain four types of document. Decide which one you need before you start
writing.

| Type      | Purpose                   | Contains                                  | Doesn't contain                    | Example                                                                   |
| --------- | ------------------------- | ----------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------- |
| Explainer | Learn a topic             | What it is, why, and when to use it       | Procedures past two steps          | [Auth architecture](/docs/guides/auth/architecture)                       |
| Tutorial  | Learn a skill by building | One path, with a reason for each choice   | Alternatives; link to an explainer | [Build a Next.js app](/docs/guides/getting-started/tutorials/with-nextjs) |
| Guide     | Finish one task           | Procedures in sequence                    | Background; link to an explainer   | [Passwordless logins](/docs/guides/auth/auth-email-passwordless)          |
| Reference | Look something up         | Parameters, return types, samples, limits | Context and use cases              | [JavaScript client](/docs/reference/javascript/introduction)              |

### Choose a template

Pick the one template that matches the page, and follow only that one. Each template
answers a reader question and names its Information Type.

| Page purpose                    | Reader question                                         | Information type         | Template                                               |
| ------------------------------- | ------------------------------------------------------- | ------------------------ | ------------------------------------------------------ |
| Learn a topic (explainer)       | What is it, and when do I use it?                       | Concept                  | [`explainer.md`](./templates/explainer.md)             |
| Finish one task (guide)         | How do I do one task?                                   | Procedure                | [`how-to-guide.md`](./templates/how-to-guide.md)       |
| Set up a framework (quickstart) | How do I get set up with my framework?                  | Procedure                | [`quickstart.md`](./templates/quickstart.md)           |
| Look up a value (reference)     | What is the value or limit?                             | Fact                     | [`reference.md`](./templates/reference.md)             |
| Learn by building (tutorial)    | Can you teach me a skill by building something with me? | Procedure                | [`tutorial.md`](./templates/tutorial.md)               |
| Fix a problem (troubleshooting) | Why is this failing, and how do I fix it?               | Fact, Process, Procedure | [`troubleshooting.md`](./templates/troubleshooting.md) |

### Open a guide with a value statement

Name what the reader can do and why it matters to them. That's what tells a reader or an
agent whether the page matches their goal.

- **Recommended**: `Restrict access to a shared table with Row Level Security. To learn how a policy is evaluated, see [Row Level Security](...).`
- **Not recommended**: Several paragraphs about how Row Level Security works before stating what the reader can do.

### Topic size

Each type above is one unit of work for the reader. An explainer covers one topic. A
guide covers one targeted task. A tutorial teaches one skill. A reference
page covers one thing the reader looks up.

#### One unit per page

Enabling Row Level Security is one guide. Writing policies is a second, and designing a
multi-tenant schema is a third. A reader who lands on the page from search should be
able to finish what they came for. Link to the related pages.

#### Keep a short piece inside its parent

A fact or a principle is often one sentence. Put it in the section it qualifies. A
heading whose only job is to point somewhere else is a link.

#### Give the next unit its own page

Split when a section has grown its own subsections and shares little with the rest of
the page beyond the subject word. The new page takes the second task or the second
concept, and this page links to it.

- **Recommended**: A passwordless email login guide with `Send a one-time password` and `Verify the code`.
- **Not recommended**: An `Authentication` page that also covers passwords, OAuth, and session storage.

## Write good frontmatter

Every guide sets `title` and `description` in its frontmatter.

### Title

Keep the title to 35 characters or fewer, in sentence case. A troubleshooting page is the exception: its title is the symptom, so it can run longer.

**Not recommended:** Avoid gerunds, such as `Creating a table`, and questions, such as
`What is a bucket?`. Avoid placeholder words such as `Fundamentals`, `Introduction`,
`Overview`, and `Basics`. A URL that already uses one of these words keeps it, because
renaming a URL breaks links.

### (Optional) Sidebar label

`sidebar_label` sets a shorter name for the page in the sidebar. The navigation section
already names the product, so the label can drop it, such as `CDN` for `Storage CDN`. The
label still names the same concept as the title.

### (Optional) Subtitle

Subtitles are decorative to add more depth to a title. If it matches the first sentence of the page,
leave it out.

- **Recommended**: A page called `Vault` has the subtitle `Manage secrets in Postgres`.

### Description

The description is the page's 150–160 character meta description. Say what the page helps
the reader do with relevant keywords.

## Information types

The [Information
Mapping](https://support.informationmapping.com/hc/en-us/articles/213446789-Present-your-information-in-a-clear-and-consistent-way)
method names six types of information. Each answers a different reader question, and
each has a form that suits it.

| Type      | Answers                              | Present with                                       | Build it per                                                                 |
| --------- | ------------------------------------ | -------------------------------------------------- | ---------------------------------------------------------------------------- |
| Procedure | How do I do it?                      | Numbered steps, or an if/then table                | [Procedures](./02-elements.md#procedures), [Tables](./02-elements.md#tables) |
| Process   | What is happening? How does it work? | A stage-by-stage description, or a when/then table | [Tables](./02-elements.md#tables), [Diagrams](./02-elements.md#diagrams)     |
| Structure | What are its parts?                  | A part and description table, or a labeled diagram | [Tables](./02-elements.md#tables), [Diagrams](./02-elements.md#diagrams)     |
| Principle | What should I do or not do?          | Text, a list, or an admonition                     | [Lists](./02-elements.md#lists), [Admonitions](./02-elements.md#admonitions) |
| Concept   | What is it?                          | Text, a list, or a diagram                         | [Lists](./02-elements.md#lists), [Diagrams](./02-elements.md#diagrams)       |
| Fact      | What are the facts?                  | Text, a list, or a table                           | [Lists](./02-elements.md#lists), [Tables](./02-elements.md#tables)           |

### Classify the content

1. Split the content into chunks. One chunk is one thing you're telling the reader.
2. For each chunk, ask which reader question it answers, and read its type off the
   table above.
3. Build each chunk in the form its `Present with` column names. A chunk already in a
   different form is a defect. Fix it.
4. Group the chunks by type, per [Grouping sections](#grouping-sections).

### Separating the types

#### Separate a procedure, a process, a structure, or a concept

Each usually reads better in its own section. Procedure and process get blended most
often, because both answer a question about how, and a reader following steps can't act
on the process sentences.

#### Keep context out of the action path

A concept or a process tends to work better before the procedure or after it than
threaded through the steps.

#### Let a principle or a fact ride along

Either is often a single sentence, so it can sit in the section it qualifies rather than
getting one of its own. A fact about timing fits in the step it describes, and a
principle can close the concept paragraph that motivates it.

#### Look again at a long paragraph

Past three or four sentences, it has often picked up a second kind of information. Label
each sentence and see where the labels change.

#### Leave connective prose alone

An introduction, a transition, an outcome, and a navigation outline describe the page
rather than the product, so none of this applies to them.

### Example

Not recommended, because one paragraph blends a concept, a procedure, and a structure:

```md
Row Level Security is a Postgres feature that restricts which rows a user can read
or write, and it's the main way to secure a table that several users share. Enable
it by running `alter table profiles enable row level security`, which takes effect
immediately. Be careful, because a table with Row Level Security enabled and no
policy returns no rows to every client, so write a policy before you deploy. The
`using` clause of a policy accepts any expression that returns a boolean.
```

## Grouping sections

Information types apply at the page level too. Group sections of related types together,
and keep the procedure group unbroken so context doesn't interrupt the action path.

### Classify a section by what the reader is doing in it

On a page about tables every section is about tables, so subject matter tells you
nothing. A reader opens a section on schemas to understand something, so it's context.

### Put text under the heading for its topic

Each paragraph sits under a heading that names its topic, and fits with the sections
beside it. When new text doesn't fit the heading above it, move it to the section it
fits, or give it its own heading.

### Split a section that serves two types

Filing it under the larger half buries the other one. Give the new half a heading, keep
the heading text of the half that stays, and cross-reference the two.

### Chunking

Apply the [Information Mapping chunking
principle](https://informationmapping.com/blogs/news/writing-for-the-web-the-magical-number-seven-plus-or-minus-two):
present 5 ± 1 related items at a time. That gives readers a manageable chunk of four to
six. Aim for the lower end when the task is complex or unfamiliar.

## Navigation and glue

### Begin a long guide with a short outline of its major section groups

Link to each group and say when a reader should use it. Don't add section navigation to
a short guide when its headings already fit on one screen.

### Connect contextual sections to their procedures

Do this when the relationship helps readers navigate. Add a brief introduction to each
section group, a transition when the information type changes, and an outcome after a
procedure. Add links selectively rather than linking every adjacent section.

## Write timeless documentation

Document the product as it is now. Language that fixes a page to a moment goes stale,
and a reader can't tell whether `currently` was written last week or three years ago.

### Avoid words that anchor a sentence to a point in time

_Linted: `timeless`. See [Lint the page](./README.md#lint-the-page)._

### Don't promise a feature that hasn't shipped

`Coming soon`, `will be available`, and `once finalized` all decay into inaccuracy, and
a reader can't act on any of them. When a phased rollout is real, state the criteria
that decide who has it: `Available to organizations on Pro and Enterprise plans`.

### Don't ship a placeholder page

A page saying `This is a placeholder` or `More details coming soon` promises content on
no schedule. Wait until the page is worth reading, or ship the smaller thing that's true
today. When navigation structure forces a page to exist, link out to resources that are
complete.

### Exceptions

Changelog, release notes, and blog content are time-sensitive by nature, and referencing
the future is their job. Procedural content can use a time word for a state change the
reader causes: `The table now appears in the editor.`

## Keep internal context out

Supabase docs are open source. Keep planning notes, unshipped features, business intent,
and references to ticketing systems out of the repo. Put review-time context in the pull
request description and product context in the team's project-management tool.
