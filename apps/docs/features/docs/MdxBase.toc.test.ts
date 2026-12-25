import { describe, expect, it } from 'vitest'

import { getMdxToc } from './MdxBase.toc'

describe('getMdxToc', () => {
  it('links each h2 and h3 to the id that the heading component renders', () => {
    const toc = getMdxToc(
      ['## Using `select` with RLS', '### Old title [#custom-id]', '#### Too deep'].join('\n\n')
    )

    expect(toc.map(({ url, depth }) => [url, depth])).toEqual([
      ['#using-select-with-rls', 2],
      ['#custom-id', 3],
    ])
  })

  it('leaves out a heading with a component, because the source does not hold its text', () => {
    const toc = getMdxToc('## More than <Price price="25" />?\n\n## Billing')

    expect(toc.map(({ url }) => url)).toEqual(['#billing'])
  })

  it('lists the heading that a content listing renders from its data', () => {
    const toc = getMdxToc('## Start\n\n<ContentListings id="supabase-way-database-build" />')

    expect(toc.map(({ title, url, depth }) => [title, url, depth])).toEqual([
      ['Start', '#start', 2],
      ['Build it', '#build-it', 3],
    ])
  })

  it('skips the headings in closed tab panels', () => {
    const toc = getMdxToc(`
<Tabs defaultActiveId="b">
<TabPanel id="a">

## In a

</TabPanel>
<TabPanel id="b">

## In b

</TabPanel>
</Tabs>

<Tabs>
<TabPanel id="c">

## In c

</TabPanel>
<TabPanel id="d">

## In d

</TabPanel>
</Tabs>
`)

    expect(toc.map(({ url }) => url)).toEqual(['#in-b', '#in-c'])
  })
})
