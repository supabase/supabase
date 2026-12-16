import { waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { SitePageRedirect } from './SitePageRedirect'
import { customRender } from '@/tests/lib/custom-render'

afterEach(() => window.history.replaceState({}, '', '/'))

describe('SitePageRedirect', () => {
  it('leaves the dashboard for the site page and keeps the query and hash', async () => {
    window.history.replaceState({}, '', '/dashboard/launch-week?claim=1#card')
    const onRedirect = vi.fn()
    customRender(<SitePageRedirect path="/launch-week" onRedirect={onRedirect} />)
    await waitFor(() => expect(onRedirect).toHaveBeenCalledWith('/launch-week?claim=1#card'))
  })

  it('keeps the same domain when the query holds another address', async () => {
    window.history.replaceState({}, '', '/dashboard/builderday?next=//evil.example')
    const onRedirect = vi.fn()
    customRender(<SitePageRedirect path="/builderday" onRedirect={onRedirect} />)
    await waitFor(() => expect(onRedirect).toHaveBeenCalledWith('/builderday?next=//evil.example'))
  })
})
