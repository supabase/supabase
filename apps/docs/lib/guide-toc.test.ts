import { describe, expect, it } from 'vitest'

import { getGuideToc } from './guide-toc'

describe('getGuideToc', () => {
  it('lists h2 and h3 headings in order and ignores other levels', () => {
    const toc = getGuideToc(
      [
        '# Title',
        '',
        '## Set up',
        'text',
        '### Install the CLI',
        '#### Detail',
        '## Next steps',
      ].join('\n')
    )

    expect(toc).toEqual([
      { title: 'Set up', url: '#set-up', depth: 2 },
      { title: 'Install the CLI', url: '#install-the-cli', depth: 3 },
      { title: 'Next steps', url: '#next-steps', depth: 2 },
    ])
  })

  it('uses a custom anchor and drops it from the title', () => {
    expect(getGuideToc('## Rate limits [#limits]')).toEqual([
      { title: 'Rate limits', url: '#limits', depth: 2 },
    ])
  })

  it('builds anchors the way the Heading component does for inline nodes', () => {
    expect(getGuideToc('## Using `supabase start` now')).toEqual([
      { title: 'Using supabase start now', url: '#using-supabase-start-now', depth: 2 },
    ])
    expect(getGuideToc('## `supabase start`')).toEqual([
      { title: 'supabase start', url: '#supabase-start', depth: 2 },
    ])
    // the space between the two inline nodes is a piece of its own, which Heading joins as an empty slug
    expect(getGuideToc('## Read the **full** [guide](/guides/auth)')).toEqual([
      { title: 'Read the full guide', url: '#read-the-full--guide', depth: 2 },
    ])
  })

  it('finds the headings after a JSX block with a blank line inside its code fence', () => {
    const content = [
      '## Find and use your keys',
      '',
      '<NamedCodeBlock name=".env">',
      '  ```bash name=.env',
      '  A=1',
      '',
      '  B=2',
      '  ```',
      '</NamedCodeBlock>',
      '',
      '### Find your keys',
      '',
      'text',
      '',
      '## Security reference',
    ].join('\n')

    expect(getGuideToc(content).map((item) => item.url)).toEqual([
      '#find-and-use-your-keys',
      '#find-your-keys',
      '#security-reference',
    ])
  })

  it('finds headings inside JSX elements and reads inline JSX text', () => {
    const content = [
      '<Admonition type="note">',
      '',
      '### Inside a note',
      '',
      '</Admonition>',
      '',
      '## With <b>bold</b> text',
    ].join('\n')

    expect(getGuideToc(content)).toEqual([
      { title: 'Inside a note', url: '#inside-a-note', depth: 3 },
      { title: 'With bold text', url: '#with-bold-text', depth: 2 },
    ])
  })

  it('leaves out headings inside tab panels', () => {
    const content = [
      '<Tabs>',
      '<TabPanel id="expo" label="Expo">',
      '',
      '### Expo setup',
      '',
      '</TabPanel>',
      '</Tabs>',
      '',
      '## After the tabs',
    ].join('\n')

    expect(getGuideToc(content).map((item) => item.title)).toEqual(['After the tabs'])
  })

  it('returns an empty list instead of throwing when the MDX does not parse', () => {
    expect(getGuideToc('## Title\n\n<Unclosed>')).toEqual([])
  })

  it('skips headings inside code fences and returns nothing without headings', () => {
    expect(getGuideToc('```md\n## Not a heading\n```\n\ntext')).toEqual([])
    expect(getGuideToc('')).toEqual([])
  })

  it('keeps duplicate headings as separate entries', () => {
    expect(getGuideToc('## Notes\n\n## Notes').map((item) => item.url)).toEqual([
      '#notes',
      '#notes',
    ])
  })
})
