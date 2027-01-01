# Judgment-rule rubric (PROTOTYPE, DOCS-1942)

Score each page on each rule: 2 = follows it throughout, 1 = mostly, with one or two lapses, 0 = breaks it repeatedly or ignores it.
The rule text lives in the full style guide. Read it with `git show 6cc00c57bb:apps/docs/style-guide/<file>`. Read only the sections you need.

| ID  | Rule                                                                                                     | Source                                                                                   |
| --- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| J1  | Opens with a value statement that names the result                                                       | 03-page-structure.md#open-a-guide-with-a-value-statement, templates/tutorial.md          |
| J2  | Follows the tutorial template's structure                                                                | templates/tutorial.md                                                                    |
| J3  | Every list and table has a lead-in sentence                                                              | 02-elements.md#introduce-every-list-with-a-lead-in-sentence                              |
| J4  | Actions are numbered steps, one action each, condition before instruction                                | 02-elements.md#procedures, 01-voice-and-tone.md#put-the-condition-before-the-instruction |
| J5  | Admonitions hold only what a reader might miss, start with the so-what, and aren't restated in body text | 02-elements.md#admonitions                                                               |
| J6  | Present tense and second person; no "will" for product behavior, no "we" for the reader                  | 01-voice-and-tone.md#use-the-present-tense, #address-the-reader-as-you                   |
| J7  | Brevity: no needless words, repeated points, or mannered prose                                           | 01-voice-and-tone.md#brevity                                                             |
| J8  | Link text describes the destination, and links are introduced                                            | 02-elements.md#links                                                                     |
| J9  | Context stays out of the action path; information types are separated                                    | 03-page-structure.md#keep-context-out-of-the-action-path                                 |
| J10 | Important information isn't in parentheses or dash asides                                                | 01-voice-and-tone.md#keep-important-information-out-of-parentheses                       |
| J11 | Code placeholders are uppercase with a `YOUR_` prefix                                                    | 02-elements.md#write-a-placeholder-in-uppercase-with-a-your_-prefix                      |
| J12 | Alt text describes the image, and no new information is only in an image                                 | 02-elements.md#images                                                                    |
