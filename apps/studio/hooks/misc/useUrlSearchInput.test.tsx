import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { createQueryHooks } from './createQueryHooks'
import { useUrlSearchInput } from './useUrlSearchInput'
import { customRender } from '@/tests/lib/custom-render'

const { useQueryState } = createQueryHooks()

const SearchInput = () => {
  const [search, setSearch] = useQueryState('search')
  const [value, setValue] = useUrlSearchInput(String(search ?? ''), (next) =>
    setSearch(next || undefined)
  )
  return <input aria-label="Search" value={value} onChange={(e) => setValue(e.target.value)} />
}

describe('useUrlSearchInput', () => {
  it('keeps the cursor in place when typing in the middle of the value', async () => {
    const user = userEvent.setup()
    const { router } = customRender(<SearchInput />, { initialUrl: '/project/default?search=abcd' })
    const input = await screen.findByRole('textbox', { name: 'Search' })

    await user.type(input, 'XY', { initialSelectionStart: 2, initialSelectionEnd: 2 })

    expect(input).toHaveValue('abXYcd')
    await waitFor(() => expect(router.state.location.search).toEqual({ search: 'abXYcd' }))
    expect(input).toHaveValue('abXYcd')
  })

  it('follows URL changes made outside the input', async () => {
    const { router } = customRender(<SearchInput />, { initialUrl: '/project/default?search=abcd' })
    const input = await screen.findByRole('textbox', { name: 'Search' })

    await router.navigate({ to: '.', search: {} as never })

    await waitFor(() => expect(input).toHaveValue(''))
  })
})
