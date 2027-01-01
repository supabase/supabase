import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { FormEvent } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import DrilldownPane from './DrilldownPane'
import { customRender } from '@/tests/lib/custom-render'

beforeEach(() => {
  vi.stubGlobal('scrollTo', vi.fn())
})

afterEach(() => {
  vi.unstubAllGlobals()
})

it.each([
  ['Enter', '{Enter}'],
  ['Space', ' '],
])('opens a nested value with %s without submitting the form', async (_, key) => {
  const user = userEvent.setup()
  const onSelectKey = vi.fn()
  const onSubmit = vi.fn((event: FormEvent) => event.preventDefault())

  customRender(
    <form onSubmit={onSubmit}>
      <DrilldownPane pane={1} jsonData={[{ stage: 'review' }]} onSelectKey={onSelectKey} />
    </form>
  )

  await user.tab()
  expect(screen.getByRole('button', { name: '0' })).toHaveFocus()
  await user.keyboard(key)

  expect(onSelectKey).toHaveBeenCalledExactlyOnceWith('0', 1)
  expect(onSubmit).not.toHaveBeenCalled()
})

it('labels an empty key without changing the key passed to the viewer', async () => {
  const user = userEvent.setup()
  const onSelectKey = vi.fn()

  customRender(<DrilldownPane pane={2} jsonData={{ '': [] }} onSelectKey={onSelectKey} />)

  await user.click(screen.getByRole('button', { name: '""' }))
  expect(onSelectKey).toHaveBeenCalledExactlyOnceWith('', 2)
})
