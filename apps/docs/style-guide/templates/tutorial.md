# Tutorial template

**Category:** Task content.

**Reader question:** "Can you teach me a skill by building something with me?"

A tutorial is a lesson. The reader learns a skill by building one concrete thing, such as semantic search or a user management app, on a path you chose for them. The reader is studying, not working on their own project, so the tutorial is opinionated: you make every choice, give the reason in a clause, and leave the alternatives out. By the end, the reader has a working result and can repeat the skill on their own project.

A how-to guide is different. It helps a reader who already knows what they want finish a task in their own project, with placeholders and branches for their case. A quickstart only sets up a framework. When a page has no skill to learn, write one of those instead.

Keep a tutorial to what a reader can finish in one sitting, about an hour. When it runs longer, or teaches a second skill, split it into a series, where each tutorial ends with a working result and the next one builds on it.

## Frontmatter

Set the following fields:

- `title`: `Tutorial: ` followed by an imperative phrase that names what the reader builds, such as `Tutorial: Build semantic search`. The prefix tells a reader the page is a lesson before they open it, in search results and AI answers too. Keep the phrase after it to 35 characters or fewer.
- `description`: one sentence of 150 to 160 characters that names what the reader builds and the skill they practice.
- `timeEstimate`: about how many minutes the tutorial takes, as a number, such as `20`. The page shows it at the top as `Estimated time: 20 min`, next to the date the page was last updated, so the reader can decide whether to start now. Time it when you follow the tutorial from a new project, and round up.

## Headings, in order

The following outline lists the page's headings. Override each numbered heading's ID with one that names what the phase does:

```text
## What you'll build                   <- optional
## Prerequisites                       <- optional
## 1. <Phase> [#<phase-id>]
## 2. <Phase> [#<phase-id>]
## 3. <Phase> [#<phase-id>]
## Result
## Next steps
```

The following headings vary:

- **What you'll build**: add it when the reader benefits from seeing the result before they start, such as a screenshot of the finished app.
- **Prerequisites**: add it when the reader needs knowledge or tools before phase 1.
- **Phases**: write two to six. Name each one for what the reader makes in it, such as `## 2. Generate embeddings on insert [#generate-embeddings]`. When a page already has a heading that other pages link to, keep its anchor as the ID.

Put at least one sentence under every heading.

## Show the destination

Keep the opening short, so the reader can scan what they'll learn. Before the first heading, write one sentence that restates the title and says what the reader builds, such as `This tutorial teaches you how to build semantic search with pgvector.` Then write `Learn how to:` followed by a bulleted list of three to five things the reader builds or learns to do. Start each item with a verb, and link the first mention of each product. Leave the time estimate out. The page shows it at the top, from `timeEstimate`.

Put the rest of the introduction under `## What you'll build`. The reader has set time aside to learn, so welcome them, and be generous about what they'll have when they finish: the working result and what it does. Show it when you can, such as a screenshot or the output of the last step, and link to the complete example code. Keep the tone warm and unhurried, as if you're sitting beside the reader. Tell them they can go at their own pace, because each phase ends with a result that shows they're on track.

Write the way you'd talk to the reader. The template's words, such as phase and result, are for you, not them, so point to a section by what the reader did in it, such as `when you set up the project`.

## Write prerequisites

List what the reader needs to know and have before phase 1, under a lead-in sentence. Name the knowledge too, such as `Basic knowledge of SQL`, so a reader can tell whether the tutorial is in reach. Assume nothing beyond the list, and spell out the basics a how-to guide would skip, such as where to run a command.

## Teach through the phases

Each phase is a short procedure that makes one part of the result. Follow the [how-to guide template](./how-to-guide.md#procedure-principles) for steps, lead-in sentences, and code. On top of those rules, teach in the following ways:

- **Make the choices.** Give one path, with no tabs, options, or alternatives. When a choice matters, say what the tutorial uses and why in one clause, and link to the page that compares the options.
- **Be concrete.** Use real names and sample data, such as a `documents` table with three rows, so the reader's results match yours. Placeholders belong in how-to guides, except for credentials.
- **End every phase with a visible result.** Show what the reader sees when the phase works, such as exact output or a screenshot, so they know they're on track.
- **Point out what to notice.** After a result, name the one detail that teaches the skill, such as `The embedding column is filled in, though you only inserted text.` Vary how you say it, so the page doesn't read like a checklist.
- **Warn about the likely mistake.** When a step often goes wrong, say what the reader sees and how to fix it, such as `If the column stays empty, check that the webhook is enabled.`
- **Keep explanation short, and link generously.** Give one or two sentences of why, then link to the explainer. Link the first mention of every concept, product, and tool the reader meets, so a reader who wants more can follow it without the tutorial stopping.
- **Link from the steps.** Every step is a chance to learn. Link each function, command, setting, and Dashboard page a step uses to its reference page or explainer, such as ``Call [`signInWithOtp`](/docs/reference/javascript/auth-signinwithotp) to send the link.`` Put the link in the step, where the reader meets the idea, not only in `## Next steps`.
- **Feed the reader's curiosity.** After a result, name what makes it work in a sentence, and link to where the idea goes further, such as `The index finds close vectors without comparing every row. To see how, see [HNSW indexes](/docs/guides/ai/vector-indexes/hnsw-indexes).` A reader who knows why something works can apply it again.

## Make it reliable

The reader can't ask you what went wrong, so every step has to work for every reader. Keep the code in `examples/` and pull it into the page with `<$CodeSample>`, so the page shows code that runs. Before you publish, follow the tutorial from a new project, start to finish.

## Write the result

Describe what the reader built, and name the skills they practiced in building it. Don't repeat the opening word for word. Then suggest one change the reader can make on their own, such as searching for a new phrase, so they practice the skill once without the steps.

## Write next steps

List the pages that take the reader further, each with a reason, under a lead-in sentence. Put the next tutorial in a series first, then the how-to guides that apply the skill to the reader's own project, then an explainer for each concept the tutorial introduced, so a reader who wants to go deeper knows where to start.

## Example

The following example is cut down from [Semantic search](/docs/guides/functions/examples/semantic-search) and rewritten to the template. The phases after the first follow it in the same way:

```mdx
---
title: 'Tutorial: Build semantic search'
description: 'Build semantic search with pgvector and Edge Functions, and learn how to generate embeddings when rows change and find the rows that match by meaning.'
timeEstimate: 20
---

This tutorial teaches you how to build semantic search with pgvector.

Learn how to:

- Find rows by what they mean, not the words they use, with [semantic search](/docs/guides/ai/semantic-search).
- Create an embedding for every row you insert, with [Edge Functions](/docs/guides/functions).
- Keep embeddings up to date as your data changes.

## What you'll build

You'll build a table that creates an embedding for every row you insert, and a search that finds a row about cats and dogs when you search for `pets`, though neither word appears in it. You can add the same search to your own project.

Take your time with it. At the end of each section, you'll try out what you just built, so you know it works before you move on. If you get stuck, compare your code with the [complete example on GitHub](https://github.com/supabase/supabase/tree/master/examples/ai/edge-functions).

## Prerequisites

Before you start, make sure you have:

- A Supabase project. To create one, go to [database.new](https://database.new).
- Basic knowledge of SQL, such as how to create a table.

## 1. Create the embeddings table [#create-the-table]

Create a table that stores each row's text and its [embedding](/docs/guides/ai/concepts#what-are-embeddings), a list of 384 numbers that captures the text's meaning. This tutorial uses an HNSW index, because you can create it before the table has data. To compare index types, see [Vector indexes](/docs/guides/ai/vector-indexes).

1. Open the [SQL Editor](/dashboard/project/_/sql).
2. Run the following SQL, which turns on the [`vector` extension](/docs/guides/database/extensions/pgvector) and creates the table with an [HNSW index](/docs/guides/ai/vector-indexes/hnsw-indexes):

   <$CodeSample path="/ai/edge-functions/supabase/migrations/20240408072601_embeddings.sql" lines={[[1, -1]]} />

3. Open the [Table Editor](/dashboard/project/_/editor) and select `embeddings`. The table is empty, with three columns: `id`, `content`, and `embedding`.
```

## Not recommended and Recommended

The following pairs show common mistakes and what to do instead:

- **Not recommended**: Tabs for the Dashboard and the CLI. **Recommended**: One way, with a link to the how-to guide that shows the other.
- **Not recommended**: A step that ends without telling the reader what they should see. **Recommended**: The exact output, followed by what to notice in it.
- **Not recommended**: Three paragraphs on how HNSW works. **Recommended**: One clause on why the tutorial uses it, and a link to the explainer.
- **Not recommended**: `YOUR_TABLE` in a tutorial. **Recommended**: A named sample table that every reader creates.

## Checklist

Before you open a pull request, check the following:

- [ ] The page teaches one skill by building one concrete result, in about an hour or less.
- [ ] The title starts with `Tutorial: `, and the opening is one sentence that restates the title, followed by `Learn how to:` and a short bulleted list.
- [ ] Any longer introduction sits under `## What you'll build`, `timeEstimate` is set, and the prerequisites name the knowledge and tools the tutorial assumes.
- [ ] The page offers one path, and each choice that matters has a reason and a link.
- [ ] Every phase ends with a result the reader can see, and each numbered heading has a fixed ID.
- [ ] The code comes from `examples/`, and someone followed the tutorial from a new project before it shipped.
- [ ] The first mention of each concept, product, and tool links to the page that explains it, and each step links the functions, commands, and settings it uses.
- [ ] `## Result` names the skills practiced and suggests one change to try, and each link in `## Next steps` has a reason.
