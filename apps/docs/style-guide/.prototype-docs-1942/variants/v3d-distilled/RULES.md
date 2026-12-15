# Docs style rules

## Voice and tone

- **Write for the reader**: Tell a reader arriving mid-task from search only what they need to finish it.
- **Document what the reader can use**: Describe behavior readers can observe, configure, or decide on; omit internal mechanism.
- **Answer the reader's next question**: After each step or fact, answer the reader's next question or link to the answer.
- **Write for a massive global audience**: Write conversational, direct English.
- **Write for a human and an LLM at once**: Use clean procedures and many code examples so the best practice is easiest.
- **Write like you talk**: Use words that sound natural spoken aloud.
- **Avoid idioms and colloquialisms**: Don't use region- or culture-specific phrases like `piece of cake`.
- **Don't use ableist language**: Don't use disability as a metaphor for something bad.
- **Prefer short, direct sentences**: Express one relationship per sentence, in fewer than 26 words.
- **Omit needless words**: Write _whether_, _can_, _if_, _now_, _decide_, and _supports_ instead of their wordy forms.
- **Cut repeated points**: Delete sentences that add no information, and link to facts stated elsewhere instead of repeating them.
- **Use the positive form**: State what something does, without double negatives or nested exceptions.
- **Cut mannered prose**: Delete `X, not Y` antitheses, rhythm-only additions, and closers that restate the paragraph.
- **Be specific and concrete**: Name the exact operation, and repeat a setting's name instead of `it`.
- **Keep coordinate ideas parallel**: Give list items and steps the same grammatical form.
- **Put the emphatic words at the end of the sentence**: End with the consequence.
- **Cover one topic in each paragraph**: Start a new paragraph when the topic or information type changes, and split dense ones.
- **Use complete sentences by default**: Use fragments only in headings, labels, or short list items.
- **Don't rely on a heading to carry meaning**: Make the first sentence under a heading stand alone.
- **Keep important information out of parentheses**: Use parentheses only for acronyms, `(Optional)`, or short examples, never `table(s)`.
- **Don't bound an aside with dashes where a direct sentence reads better**: Write a separate sentence.
- **Put the condition before the instruction**: Write `To delete the document, click **Delete**.`
- **Spell out an abbreviation on first use**: Expand unfamiliar abbreviations once; `API` and `SQL` are exempt.
- **Use the Oxford comma**: Write `functions, tables, and indexes`.
- **Use American English**: Write `color`, `organize`, and `center`.

Linted: Address the reader as `you`, Don't refer to the position of something on the page, Use the present tense

## Elements

- **Choosing a component**: Pick the component for the information type, choosing the most specific when several fit.
- **Use an admonition for information a reader might otherwise miss**: Use one only when missing it changes the outcome, and never stack them.
- **Begin every admonition with its impact and purpose: the "so what."**: Open with why it matters: for `danger` and `caution`, the consequence; for `deprecation`, the effect, then migration.
- **Don't restate an admonition in the body text**: Make it cover a point the adjacent paragraph doesn't.
- **Admonitions**: Set `type` to `danger`, `deprecation`, `caution`, or `note`, by severity, with no headings inside.
- **Admonitions**: Put a note essential to completing a step in the procedure instead.
- **Use bold, italics, and code for distinct purposes**: Bold UI labels and must-not-miss terms, italicize new terms and titles, code anything literal.
- **Name a control by its label**: Write `Click **Notifications**`, not `Click the bell icon`.
- **Headings**: Don't rename a heading that pages link to.
- **Choose the list type by whether order matters**: Number sequential steps (`1`, `2`) and dash (`-`) everything else.
- **Point forward to a list with _the following_**: Use _the following_ when a sentence sits between the reference and the list.
- **Don't nest lists more than two deep**: Nest at most two levels.
- **Footnotes**: Put the information in the sentence or a linked section.
- **Expandable content**: Put only skippable detail in `<details>` with `<summary>`.
- **Use a procedure when a human or an agent must perform actions to reach an outcome**: Start each numbered step with an imperative verb, location first, one action per step.
- **Use a procedure when a human or an agent must perform actions to reach an outcome**: Add an orientation step only when real, never `Locate the **Save** button`.
- **Pair Dashboard steps with a terminal option**: Add a `psql`, CLI, or Management API path, in tabs.
- **Name what a command changes**: State side effects, such as `supabase db reset` deleting local data.
- **For every "run the following SQL" step**: Paste this snippet before the SQL block:

  ```mdx
  Run the following SQL using the [SQL Editor](/dashboard/project/_/sql) in the Supabase Dashboard or with `psql` over a direct connection. To connect with `psql`, see [Direct connection](/docs/guides/database/connecting-to-postgres#direct-connection).
  ```

- **Model an example on the page's other examples**: Match their names, setup, and length.
- **Show a file that the reader copies in full**: Use a partial or `$CodeSample`, never a `// ...` stub.
- **Keep code lines short so the reader doesn't scroll**: Split long shell commands with `\`, and run `pnpm format`.
- **Pull code from a source file with `$CodeSample`**: Use `<$CodeSample />` with a path relative to `examples`.
- **Group related files with `$CodeTabs`**: Wrap two or more code blocks in `<$CodeTabs>`.
- **Make JavaScript and TypeScript compile so type hints show**: Put setup above `// ---cut---`, only in JS or TS, and only when imports resolve.
- **Show the reader's project URL and keys with `ProjectConfigVariables`**: Use `<ProjectConfigVariables variable="url" />` or `"publishable"`.
- **Use tabs for alternative instructions across platforms or languages**: Never tab sequential content, and state facts common to every tab once.
- **Use a table when each row shares the same set of attributes**: Make a one-column table a list, and keep cells short.
- **Don't merge cells**: Use two tables instead.
- **Use a diagram when the text explains how parts connect**: Add one for three or more components or a cross-system sequence.
- **Use a diagram to support the prose**: State the takeaway in the nearby text.
- **Diagrams**: Use a `mermaid` fence, keyword first, one flow, quoted special-character labels, and no hardcoded colors.
- **Diagrams**: Write `accDescr` naming the nodes and relationships, not restating the title.
- **Use an image when the reader needs to recognize something on screen**: Save to `apps/docs/public/img`, `.svg` for vectors, `.png` otherwise.
- **Redact sensitive information**: Remove API keys and secrets from screenshots.
- **Write alt text that describes the image**: Name its labeled parts, relationships, and values.
- **Never put new information only in an image**: Put it in the text too.
- **Don't use an image of text, code, or terminal output**: Use real text.
- **Include a video as a table of contents video**: Set `tocVideo` in frontmatter.
- **Link selectively**: Link each destination once per page, explain terms inline, and never make two sections point to each other.
- **Write link text that describes the destination**: Use the target's title or what the reader gets, never `click here`.
- **Put the identifying words first, and keep the text short**: Write `see the [reference section](/link)`.
- **Introduce a link**: Write `See [Title].`, `For more information, see [Title].`, or `For more information about X, see [Title].`
- **Keep sentence punctuation outside the link**: Write `[Test your code](/link).`
- **Say when a link does something the reader won't expect**: Name downloads, new tabs, and in-page jumps.
- **Say when a link leaves Supabase docs**: Name the external destination in the sentence.
- **Link to a section with its anchor**: Append `#anchor` to the path.
- **Reuse shared content with `$Partial`**: Put repeated content in `apps/docs/content/_partials` and include it with `$Partial`.
- **Use a content listing on an overview or index page**: Place `<ContentListings id="..." />` inline; use a partial only when reused or gated, and `feature` per item.

Linted: Format headings in sentence case, Put at least one sentence under every heading, Introduce every list with a lead-in sentence, Prefer a paragraph to a single-item list, Blockquotes, Prefer lowercase for SQL, Write a placeholder in uppercase with a `YOUR_` prefix, Introduce every table with a lead-in sentence, Every diagram needs `accTitle` and `accDescr`, Every image needs an `alt` attribute, Never use a bare URL as link text, Don't include the `https://supabase.com` origin

## Page structure

- **Document types**: Choose one type first; keep procedures out of explainers, alternatives out of tutorials, and background out of guides.
- **Choose a template**: Follow the one matching template; if none fits, ask the requester.

| Page purpose                    | Information type         | Template             |
| ------------------------------- | ------------------------ | -------------------- |
| Learn a topic (explainer)       | Concept                  | `explainer.md`       |
| Finish one task (guide)         | Procedure                | `how-to-guide.md`    |
| Set up a framework (quickstart) | Procedure                | `quickstart.md`      |
| Look up a value (reference)     | Fact                     | `reference.md`       |
| Learn by building (tutorial)    | Procedure                | `tutorial.md`        |
| Fix a problem (troubleshooting) | Fact, Process, Procedure | `troubleshooting.md` |

- **Open a guide with a value statement**: Name what the reader can do and why, and move background to an explainer.
- **One unit per page**: Cover one task, topic, skill, or lookup per page.
- **Keep a short piece inside its parent**: Put a one-sentence fact in the section it qualifies.
- **Give the next unit its own page**: Split out a section with its own subsections that shares only the subject word.
- **Write good frontmatter**: Set `title` and `description`.
- **Title**: Use 35 characters or fewer, except troubleshooting; imperative for tasks, `Tutorial: ` plus imperative for tutorials, noun phrases otherwise.
- **Title**: Name the product only when the noun alone is ambiguous.
- **Title**: Avoid gerunds, questions, `Fundamentals`, `Introduction`, `Overview`, and `Basics`.
- **(Optional) Sidebar label**: Shorten `sidebar_label` by dropping the product name.
- **(Optional) Subtitle**: Omit a subtitle that matches the first sentence.
- **Description**: Write 150–160 characters saying what the page helps the reader do.
- **Classify the content**: Chunk content, classify each chunk by reader question, and present it in its type's form.
- **Separate a procedure, a process, a structure, or a concept**: Give each its own section.
- **Keep context out of the action path**: Put concepts before or after procedures.
- **Let a principle or a fact ride along**: Put it in the section it qualifies.
- **Information types**: Present procedures as steps, processes as stages, structures as part tables, and the rest as text or lists.
- **Look again at a long paragraph**: Split one past three or four sentences where its type changes.
- **Leave connective prose alone**: Don't classify introductions, transitions, outcomes, or outlines.
- **Grouping sections**: Keep the procedure group unbroken.
- **Classify a section by what the reader is doing in it**: Classify by activity, not subject.
- **Put text under the heading for its topic**: Move misfit text, or give it a heading.
- **Split a section that serves two types**: Give the new half a heading, keep the original heading, and cross-reference them.
- **Split a section that serves two types**: Order concept opener, procedures, concept and process, then structure and fact.
- **Chunking**: Present 5 ± 1 items or sections at a time, and group procedures past six steps into phases.
- **Chunking**: Never pad steps to a minimum, and keep lookup entries in alphabetical or API order.
- **Begin a long guide with a short outline of its major section groups**: Link each group and say when to use it; skip it when headings fit one screen.
- **Connect contextual sections to their procedures**: Add group introductions, type-change transitions, and outcomes after procedures.
- **Don't promise a feature that hasn't shipped**: Never write `coming soon`; state who has it.
- **Don't ship a placeholder page**: Ship the smaller true page instead.
- **Keep internal context out**: Leave planning notes, unshipped features, business intent, and ticket references out.

Linted: Avoid words that anchor a sentence to a point in time

## Words

- **`&`**: Write _and_ except in UI labels, code, or tight labels.
- **abort**: Write _stop_, _exit_, _cancel_, or _end_.
- **access**: Prefer _view_, _find_, _edit_, _open_, or _use_.
- **admin**: Write _administrator_ except in names and labels.
- **agent**: Lowercase; _AI agent_ on first ambiguous use.
- **allowlist and denylist**: Use as nouns, not verbs.
- **allows you to**: Write _lets you_.
- **alpha and beta**: Lowercase unless in a product name.
- **among and between**: _between_ for distinct items.
- **and/or**: Rewrite with _and_ or _or_.
- **API**: Never for a single method or endpoint.
- **app and application**: _app_ for end-user software.
- **as and since**: Write _because_ for causation.
- **authentication and authorization**: Never _authN_ or _authZ_.
- **auto-**: Use closed forms, such as _autoscaling_.
- **backend**: Not _back-end_ or _back end_.
- **base64**: Lowercase outside code.
- **black-box, gray-box, and white-box**: Describe what the method observes.
- **boolean**: Lowercase for the type; _Boolean_ logic.
- **button**: _click_ it; bold the exact label.
- **can, may, might, must, and should**: Avoid ambiguous _should_.
- **checkboxes**: _select_ and _clear_, not _check_.
- **click**: Not _click on_; _tap_ for touch.
- **client**: Never shorthand for _client library_.
- **click here**: Never as link text.
- **command-line interface**: Write _Supabase CLI_, then _CLI_.
- **config**: Write _configuration_ in prose.
- **console and dashboard**: Write _Supabase Dashboard_.
- **data**: Singular: _the data is_.
- **data center**: Not _datacenter_.
- **data source**: Not _datasource_ outside code.
- **data type**: Not _datatype_.
- **dedicated pooler**: Lowercase.
- **deprecate**: Never to mean removed.
- **dialog**: Not _dialogue_ or _popup_.
- **directory and folder**: _directory_ in CLIs, _folder_ in GUIs.
- **disable**: Never _disabled_ for broken.
- **display**: Give it an object, or write _appear_.
- **docs**: Write _documentation_ in prose.
- **dropdown**: Prefer _list_ or _menu_; never _drop-down_.
- **dummy**: Write _placeholder_ or _sample_.
- **email**: Not _e-mail_; verb is _send email_.
- **enable**: Prefer _lets you_ over _enables you_.
- **endpoint**: Not _end point_.
- **enter**: _enter_ text in fields, not _type_.
- **etc.**: Write _such as_ or _including_.
- **execute**: Write _run_.
- **extract**: Not _unzip_ or _untar_ in prose.
- **fail over and failover**: _fail over_ verb, _failover_ noun.
- **filename**: Not _file name_.
- **file system**: Not _filesystem_ outside code.
- **fill in and fill out**: _fill in_ fields, _fill out_ forms.
- **foo, bar, and baz**: Use meaningful names.
- **frontend**: Not _front-end_ or _front end_.
- **hardcode and hardcoded**: No hyphen.
- **health and healthy**: State the observable condition.
- **hover**: _hold the pointer over_ or _point to_.
- **HTTPS**: Not _HTTPs_.
- **ID**: Not _Id_ or _id_ outside code.
- **impact**: Noun only; verb is _affect_.
- **index**: Plural _indexes_.
- **ingest**: Write _import_, _load_, or _copy_.
- **inline**: Not _in-line_.
- **internet**: Lowercase.
- **just**: Remove, or write _only_.
- **key**: Never to mean important.
- **key-value pair**: Not _key/value pair_.
- **kill**: Write _stop_, _exit_, _cancel_, or _end_.
- **LLM**: Expand _large language model (LLM)_ once.
- **login and log in**: Write _sign in_.
- **master and slave**: Write _primary and replica_.
- **media type**: Not _MIME type_.
- **microservices**: Not _micro-services_.
- **Multigres**: Not _multi-gres_ or _MultiGres_.
- **must**: Requirements only, never recommendations.
- **native**: Prefer _built-in_; never describe people.
- **numbers**: Spell out zero through nine; numerals from 10.
- **OAuth 2.0**: Not _OAuth2_ or _OAuth 2_.
- **once**: Write _after_ for sequence.
- **on-premises**: Not _on-premise_ or _on prem_.
- **paid plan**: Write _Pro Plan and above_.
- **performant**: Give a specific measure.
- **persist**: Write _store_, not transitive _persist_.
- **plain text and plaintext**: _plaintext_ only in cryptography.
- **plugin**: Noun _plugin_, verb _plug in_.
- **popup**: Name the dialog, menu, or window.
- **read-only**: Always hyphenate.
- **Realtime**: Product capitalized; adjective _real-time_.
- **repository**: Prefer over _repo_.
- **retry**: Avoid _retriable_ and _retryable_.
- **run time and runtime**: _runtime_ environment, _run time_ duration.
- **sanity check**: Write _confidence check_.
- **screenshot**: Noun only; _take a screenshot_.
- **select**: _select_ items; bold the label.
- **setup and set up**: _setup_ noun, _set up_ verb.
- **shared pooler**: Lowercase.
- **sign in and sign-in**: _sign in_ verb, _sign-in_ noun.
- **spin up**: Write _create_ or _start_.
- **SQL**: Write _a SQL query_.
- **SSH**: Never a verb.
- **startup and start up**: _startup_ noun, _start up_ verb.
- **Supabase**: Capitalize; _Supabase Platform_.
- **table name**: Two words; specific names as code.
- **target**: Write _intended for_ about people.
- **terminate**: Write _stop_, _exit_, _cancel_, or _end_.
- **third party and third-party**: Noun, adjective; never _3rd_.
- **this and that**: Add a noun when unclear.
- **timeout and time out**: _timeout_ noun, _time out_ verb.
- **timestamp**: Not _time stamp_.
- **time zone and time-zone**: _time zone_ noun, _time-zone_ adjective.
- **toggles**: _enable_ or _disable_, not _click the toggle_.
- **UI**: Name the specific interface.
- **URL**: Not _web address_.
- **user**: The reader's end users only.
- **vCPU**: Supabase compute in _vCPUs_, not _cores_.
- **versus**: _versus_ in prose; headings use `X vs Y`.
- **web**: Lowercase.
- **while**: _although_ for contrast.
- **will and would**: _will_ for actual future; _can_ for _would_.
- **workload**: Prefer _app_, _service_, _database_, or _job_.

Linted: abbreviations, above, below, currently, easy, quick, and simple, first person, higher and lower, in order to, later and earlier, latest, new, and soon, leverage, marketing language, newer and older, numbers in product versions, obviously and of course, please, Postgres, powered by, prior to and subsequent to, singular they, slang abbreviations, utilize, vague verbs, we, you
