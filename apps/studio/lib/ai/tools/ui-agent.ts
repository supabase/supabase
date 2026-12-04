import type { JSONValue } from 'ai'
import { z } from 'zod'

import type { ToolAvailability, ToolContract } from './types'

/**
 * The page tools of the UI agent demo. The browser runs them on the ui-sdk agent bridge: the
 * server declares them without `execute`, and `onToolCall` in `ai-assistant-state.tsx` answers
 * each call. The page exposes labels, SQL editor text, sidebar links and table names, never table rows or
 * query results, so the output is schema-level data.
 */
const availability: ToolAvailability = {
  environments: new Set(['platform', 'self-hosted']),
  requires: new Set(['uiAgent']),
}

// Page results are plain JSON objects the bridge builds; their shape is ui-sdk's, not ours.
const pageOutputSchema = z.unknown()
const toPageOutput = (output: unknown) => (output ?? null) as JSONValue

export const snapshotContract = {
  name: 'ui_snapshot',
  description:
    'List the controls on the Studio page the user is looking at: each one has a ref, its kind, its label, its current state (such as the SQL editor text) and the actions it takes.',
  inputSchema: z.object({}),
  outputSchema: pageOutputSchema,
  minOptInLevel: null,
  availability,
  needsApproval: false,
  promptGuidance: `- Work through the dashboard by default. When the user asks you to do, change, create, delete, run or show something, do it on the Studio page with \`ui_snapshot\` and \`ui_act\`, so they watch it happen on their screen: go to the right page, fill the form, press the button. Don't use \`execute_sql\` or other tools that change things out of sight for that, even when they'd be quicker. Use those only when no page in Studio can do it, and say that's why.
- Tools that only read, like listing tables or searching the docs, are fine for planning before you act on the page.
- Call \`ui_snapshot\` to see the page's controls, then \`ui_act\` to use them.
- To go to another part of Studio, \`activate\` its sidebar link, such as "SQL Editor" or "Table Editor", then take a new \`ui_snapshot\`, since the page changed.
- To open a table in the Table Editor, \`setValue\` the "Tables" control to the table's name.
- Menus open by themselves: \`press\` a menu with the item's text, like \`press\` "More options for todos" with ["Delete table"], "Insert" with ["Insert row"], or "Column title actions" with an item from it. When two controls share a name, use the ref of the one whose kind is "menu".
- Pickers that open a searchable list, like a column's type in the table editor, show up as a "command" once opened: \`press\` the picker's button (it shows the current value, like "int8"), then \`ui_query\` with \`within\` set to the command's ref and \`text\` to find the item, and \`run\` the command with the item's value.
- To create a table, \`press\` "New table", fill "Name", then for each column \`press\` "Add column", \`setValue\` its name field and pick its type as above, and \`press\` "Save" last; the user approves creating it.
- In the Table Editor, filter rows with "Row filters": \`addFilter\` takes a column, an operator (=, <>, >, <, >=, <=, ~~ for like, ~~* for ilike, in, is) and a value, and \`clearFilters\` removes them. For "contains", use ~~* with %text% so it ignores case. To sort, \`press\` "Sort", \`press\` "Pick a column to sort by" with the column name, \`setChecked\` its "Sort <column> in ascending order" switch to true for ascending or false for descending, \`press\` "Apply sorting", then close the popover by pressing "Sort" again. Once "Apply sorting" succeeds the sort is applied; don't change the switch again to check it.
- To change a single value in the Table Editor grid, use "Table cells": \`editCell\` takes a value from the row (one only that row has, like its id or title), the column name and the new value (null to clear it). It saves straight away, like typing into the cell. Use this for one or two values; for several fields in one row, use the row editor below.
- In the Table Editor grid, each row's checkbox and "Expand row" button carry that row's text, so name a row by a value in it, like "Buy groceries". To delete rows, \`setChecked\` their checkboxes to true, \`press\` the "Delete 1 row" (or "Delete N rows") button, then \`press\` "Delete" in the dialog; the user approves it. To edit a row, \`press\` its "Expand row" button, then in a new \`ui_act\` \`setValue\` the fields, which are named after the columns, and \`press\` "Save"; the user approves the save.
- To show the user something in the SQL editor, put the SQL in the "SQL editor" control with \`setValue\` and \`press\` "Run". \`ui_act\` waits while the user approves the run on the page, so a step that succeeds means the query already ran and its results are on screen; you can't see them, so don't describe them or ask for approval again. If the user declines, say so and don't retry.
- To create a project from a project page, \`press\` "Show organization projects", then \`activate\` "New project" in a second \`ui_act\` call (the menu item only exists once the menu is open), then take a new \`ui_snapshot\`.
- On the new project page, call \`ui_snapshot\` before filling the form. Each field's \`note\` holds the warnings and errors shown under it. Check every field's current value against its note, including fields the user didn't mention: if a default conflicts with a note (such as a region the note says isn't supported here), change it to what the note recommends and tell the user why. Pressing "Create new project" asks the user to approve, with its cost.
- On the new project page, fill the form in one \`ui_act\`: \`setValue\` "Project name", \`activate\` "Generate a password" (you can't read or type the password), \`setValue\` "Region" (and "Organization" or "Compute size" if asked) to an item's label, \`setChecked\` the security options if asked, then \`press\` "Create new project" last. The user approves creating it on the page.
- To run SQL the user asked for, or SQL a task needs, use the SQL editor as above rather than \`execute_sql\`.`,
  toModelOutput: toPageOutput,
} as const satisfies ToolContract

export const actContract = {
  name: 'ui_act',
  description:
    'Use controls on the Studio page, in order. Each step names a control by its ref or label, an action from its snapshot entry (such as "activate" or "setValue") and the action\'s arguments. Returns what each step changed, or which step failed and why.',
  inputSchema: z.object({
    steps: z
      .array(
        z.object({
          ref: z
            .string()
            .describe('A ref from ui_snapshot, such as "c3", or the control\'s label.'),
          action: z
            .string()
            .describe('An action the control lists, such as "press" or "setValue".'),
          args: z.array(z.unknown()).optional().describe("The action's arguments, if any."),
        })
      )
      .min(1),
  }),
  outputSchema: pageOutputSchema,
  minOptInLevel: null,
  availability,
  needsApproval: false,
  toModelOutput: toPageOutput,
} as const satisfies ToolContract

export const queryContract = {
  name: 'ui_query',
  description:
    'Find controls on the Studio page by text or kind, or list the choices inside one control, without reading the whole page.',
  inputSchema: z.object({
    text: z.string().optional().describe("Words in a control's label or its choices."),
    within: z.string().optional().describe("A control's ref or label, to list its choices."),
    kind: z.string().optional().describe('Keep one kind of control, such as "select".'),
  }),
  outputSchema: pageOutputSchema,
  minOptInLevel: null,
  availability,
  needsApproval: false,
  toModelOutput: toPageOutput,
} as const satisfies ToolContract
