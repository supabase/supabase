import { describe, expect, it } from 'vitest'

import { YouTube } from './YouTube'

describe('YouTube markdown schema', () => {
  it('renders the embed as a titled link to the video', () => {
    expect(
      YouTube({ props: { id: 'codAs9-NeHM', title: 'Sending Database Webhooks on table changes' } })
    ).toBe(
      '[Video: Sending Database Webhooks on table changes](https://www.youtube.com/watch?v=codAs9-NeHM)'
    )
  })
})
