# Voice and tone

Our voice and tone are clean and straightforward. Elegant prose is succinct: it brings a
reader to understanding without spending extra words.

| If you're deciding                       | Read                                            |
| ---------------------------------------- | ----------------------------------------------- |
| How to mentally frame how you write      | [Audience](#audience)                           |
| How to write sharper and more succinctly | [Brevity](#brevity)                             |
| How to write consistently and correctly  | [Sentence construction](#sentence-construction) |

## Audience

### Write for the reader

The reader is a developer with a job to do, arriving mid-task from a search result
rather than from the top of the page. Their Postgres experience ranges from none to
deep, and they may be evaluating Supabase or already running it in production. Think
about the task they came to complete. Tell them what, and only what, they need to know
to finish it.

### Document what the reader can use

Describe behavior the reader can observe, configure, or decide on. Leave out internal
mechanism, such as an algorithm or a limit inside a service, unless the reader acts on
it. A reader who doesn't need a detail still has to work out that they don't.

- **Recommended**: `The functions service reuses workers, so top-level code runs once for each worker. Put heavy setup there.`
- **Not recommended**: `Concurrent cold requests start up to one worker for each CPU, and later requests rotate across those workers.`

### Answer the reader's next question

After each step or fact, think of the first question the reader asks next, and answer
it on the page or link to the answer. After `Enable RLS on the table`, the reader asks
what happens to existing queries. Say that, until a policy allows them, your app's reads
return no rows and its inserts fail.

### Write for a massive global audience

Many readers have a native language that isn't English. Conversational, direct English
is easier to understand, localize, and read aloud.

### Write for a human and an LLM at once

Both read our pages. Some principles overlap while others don't. For a human, be kind
and respect their free will. For an LLM, you may need to nudge it to choose the best
practice. Use clean procedures and lots of code examples to make the best path the
easiest choice.

### Write like you talk

Many readers who use English as an additional language learn conversational rather than
academic English. Use words and sentences that sound natural when spoken. Read your
writing out loud to find the clearest phrasing.

### Avoid idioms and colloquialisms

A phrase like `piece of cake` is often specific to a region or culture.

### Don't use ableist language

Words that use disability as a metaphor for something bad exclude the readers they
describe.

### Address the reader as `you`

Don't use `we` to refer to the reader. Use `we` only to refer to the Supabase team.

## Brevity

### Prefer short, direct sentences

Express one relationship at a time and avoid unnecessary compound structures. Each
sentence gets easier to understand, localize, and interpret consistently.

### Omit needless words

Cut every word that does no work. The replacements below recur often enough to be worth
memorizing.

| Wordy                          | Direct   |
| ------------------------------ | -------- |
| the question as to whether     | whether  |
| is able to, has the ability to | can      |
| in the event that              | if       |
| at this point in time          | now      |
| make a decision about          | decide   |
| provides support for           | supports |

### Cut repeated points

If you can remove a sentence without losing information, remove it. Watch for a section
that restates what an earlier section established, and for three phrasings of one idea:
`It's free`, `You won't be billed`, `No charge`.

### Use the positive form

State what something does. A positive sentence is shorter and tells the reader what to
do next. Double negatives and nested exceptions are the hardest version of this to read.

- **Recommended**: `You can continue without a path.`
- **Not recommended**: `A missing path won't prevent you from continuing.`

### Cut mannered prose

Some sentences exist to sound composed. They carry nothing, and these three are the
common shapes:

- **Recommended**: `Write alt text that describes the image. A topic name is what the nearby heading already says.`
- **Not recommended**: `Write alt text that describes the image, not the topic.`

### Be specific and concrete

A vague verb makes the reader guess at the operation. Name the operation instead.

- **Recommended**: `Create, edit, and delete tables in the Table Editor.`
- **Not recommended**: `Manage your tables in the Table Editor.`

### Keep coordinate ideas parallel

List items and procedure steps are coordinate ideas, so give them the same grammatical
form. A step list that mixes imperatives with descriptions reads as though the steps do
different kinds of work.

- **Recommended**: `Install the CLI`, `Start the local stack`, `Apply the migration`
- **Not recommended**: `Install the CLI`, `The local stack starts next`, `Applying the migration`

### Put the emphatic words at the end of the sentence

The end of a sentence is where a reader's attention lands, so put the consequence there
rather than in the middle.

- **Recommended**: `A table with Row Level Security enabled and no policy returns no rows to every client.`
- **Not recommended**: `Every client gets no rows back from a table that has Row Level Security enabled and no policy, which is worth knowing.`

## Sentence construction

### Cover one topic in each paragraph

Start a new paragraph when the topic changes, or when you move between [information
types](./03-page-structure.md). Short paragraphs are fine.

### Use complete sentences by default

They identify the actor and the action, which reduces ambiguity for readers,
translators, and agents. Use sentence fragments only where they improve scanning, such
as headings, labels, or short list items.

### Don't rely on a heading to carry meaning

Headings guide the reader's eye and organize the page, but the content beneath one has
to stand on its own. The first sentence can restate the heading, even if that sounds
redundant. Readers skim headings and then return to the section that interests them, so
the opening sentence is what confirms they're in the right place.

### Keep important information out of parentheses

Some readers skip anything parenthesized, so a step they need can't live there.

- **Recommended**: ``Enter a six-digit hex number, and then select **OK**. For example, for forest green, enter `228B22`.``
- **Not recommended**: ``Enter a six-digit hex number (for example, if you want the color forest green, enter `228B22`), and then select **OK**.``

### Don't bound an aside with dashes where a direct sentence reads better

A pair of dashes interrupts the sentence the same way parentheses do, and the
interruption is usually a second sentence trying to escape. Google allows a dash in
place of parentheses; Supabase docs prefer the separate sentence.

- **Recommended**: `Don't add steps to reach a minimum. The range organizes information; it isn't a required length.`
- **Not recommended**: `Don't add steps to reach a minimum — the range organizes information, it isn't a required length.`

### Put the condition before the instruction

When an action only applies in some cases, name the case first. A reader who sees the
condition up front can skip the whole sentence. A reader who meets it at the end has
already read the instruction for nothing.

- **Recommended**: `To delete the entire document, click **Delete**.`
- **Not recommended**: `Click **Delete** if you want to delete the entire document.`
- **Recommended**: `For more information, see [Row Level Security](/docs/guides/database/postgres/row-level-security).`
- **Not recommended**: `See [Row Level Security](/docs/guides/database/postgres/row-level-security) for more information.`

### Don't refer to the position of something on the page

_Linted: `position`. See [Lint the page](./README.md#lint-the-page)._

#### Spell out an abbreviation on first use

The exception is an abbreviation as familiar as `API` or `SQL`. Write full-text search
(FTS) once, then use `FTS`. A screen reader may read an unfamiliar abbreviation as a
word.

### Use the Oxford comma

Write `functions, tables, and indexes`.

### Use American English

Write `color, organize, center, and artifact`.

### Use the present tense

Write `the AI assistant answers your question` rather than `the AI assistant will answer
your question`.
