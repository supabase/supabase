import { describe, expect, it } from 'vitest'

import { describeUiAct, describeUiQuery, withPageLabels } from './Message.Parts.pageSteps.utils'

describe('describeUiAct', () => {
  it.each([
    { steps: [{ ref: 'Save', action: 'press' }], label: 'Pressed Save' },
    {
      steps: [{ ref: 'Insert', action: 'press', args: ['Insert row'] }],
      label: 'Chose Insert row',
    },
    {
      steps: [
        { ref: 'SQL editor', action: 'setValue', args: ['select 1'] },
        { ref: 'Run', action: 'press' },
      ],
      label: 'Typed in SQL editor and pressed Run',
    },
    // Bare snapshot refs mean nothing to a reader
    { steps: [{ ref: 'c12', action: 'press' }], label: 'Pressed a button' },
    {
      steps: [
        { ref: 'Name', action: 'setValue', args: ['projects'] },
        { ref: 'Add column', action: 'press' },
        { ref: 'c4', action: 'setValue', args: ['due_date'] },
        { ref: 'Save', action: 'press' },
      ],
      label: 'Filled in Name, pressed Add column, and 2 more',
    },
    {
      steps: [{ ref: 'Table cells', action: 'editCell', args: ['1', 'title', 'x'] }],
      label: 'Edited title',
    },
  ])('describes "$label"', ({ steps, label }) => {
    expect(describeUiAct({ steps })).toBe(label)
  })

  it('falls back when the input is malformed', () => {
    expect(describeUiAct({ steps: [] })).toBeUndefined()
    expect(describeUiAct(undefined)).toBeUndefined()
  })
})

describe('describeUiQuery', () => {
  it('names what it searched for', () => {
    expect(describeUiQuery({ text: 'int8', within: 'c3' })).toBe('Looked for "int8"')
    expect(describeUiQuery({ within: 'Region' })).toBe('Listed choices in Region')
    expect(describeUiQuery({})).toBeUndefined()
  })
})

describe('withPageLabels', () => {
  it('names bare refs with the labels the page reported', () => {
    const parts = withPageLabels([
      {
        type: 'tool-ui_snapshot',
        toolCallId: 'snapshot-1',
        state: 'output-available',
        input: {},
        output: [{ ref: 'c5', component: 'button', label: 'Save' }],
      },
      {
        type: 'tool-ui_act',
        toolCallId: 'act-1',
        state: 'output-available',
        input: {
          steps: [
            { ref: 'c5', action: 'press' },
            { ref: 'c9', action: 'press' },
          ],
        },
        output: {},
      },
    ])

    const act = parts[1]
    expect(act.type === 'tool-ui_act' && describeUiAct(act.input)).toBe(
      'Pressed Save and pressed a button'
    )
  })
})
