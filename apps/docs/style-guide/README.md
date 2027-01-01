# Supabase documentation style guide

This guide is the source of truth for the Supabase voice, the structure of our
technical documents, and how we talk about the product.

## Navigation

The files in the style guide are numbered in the order of content size, from the word
level to the whole page. `WORD_LIST` holds our word consistency decisions.

| File                                             | Covers                                             |
| ------------------------------------------------ | -------------------------------------------------- |
| [`WORD_LIST.md`](./WORD_LIST.md)                 | Terminology, spelling, capitalization              |
| [`01-voice-and-tone.md`](./01-voice-and-tone.md) | Person, tense, sentence length, brevity            |
| [`02-elements.md`](./02-elements.md)             | Admonitions, code blocks, procedures, tabs, images |
| [`03-page-structure.md`](./03-page-structure.md) | Document type, section grouping, chunking          |
| [`templates/`](./templates/)                     | Page structures for the page types that have one   |

## Lint the page

Run the linter on the page before you edit and again when you finish:

```bash
node apps/docs/style-guide/lint/lint.mjs <path-to-page.mdx>
```

It applies the fixes that need no judgment in place, such as `PostgreSQL` to
`Postgres` and `in order to` to `to`, and prints each one. Then it prints every
remaining finding as `line rule match`, with a summary. Fix every finding.

A section marked _Linted_ is enforced by the linter, so you don't need to apply it by
hand. This replaces the mechanical pass over the [Phrase groups](./WORD_LIST.md#phrase-groups).
Still run the judgment pass from [Use with an AI agent](./WORD_LIST.md#use-with-an-ai-agent).

## References

- For spelling, see [Merriam-Webster.com](https://merriam-webster.com)
- For gaps, see [Google developer documentation style guide](https://developers.google.com/style)
