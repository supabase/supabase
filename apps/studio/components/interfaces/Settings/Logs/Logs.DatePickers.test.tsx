import { QueryClient } from '@tanstack/react-query'
import { fireEvent, screen } from '@testing-library/react'
import { LOCAL_STORAGE_KEYS } from 'common'
import { afterEach, expect, test, vi } from 'vitest'

import { LogsDatePicker } from './Logs.DatePickers'
import { projectKeys } from '@/data/projects/keys'
import { TimezoneProvider } from '@/lib/datetime'
import { customRender } from '@/tests/lib/custom-render'

afterEach(() => localStorage.removeItem(LOCAL_STORAGE_KEYS.UI_TIMEZONE))

test('edits the report range in Studio time across midnight and submits UTC instants', async () => {
  localStorage.setItem(LOCAL_STORAGE_KEYS.UI_TIMEZONE, JSON.stringify('Asia/Kathmandu'))
  const onSubmit = vi.fn()
  const value = { from: '2026-12-15T17:30:00.000Z', to: '2026-12-15T19:00:00.000Z' }
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })
  queryClient.setQueryData(projectKeys.detail('default'), { ref: 'default' })
  customRender(
    <TimezoneProvider>
      <LogsDatePicker variant="report" value={value} helpers={[]} onSubmit={onSubmit} />
    </TimezoneProvider>,
    { queryClient }
  )
  fireEvent.click(await screen.findByRole('button', { name: '15 Dec, 23:15 – 16 Dec, 00:45' }))
  const [start, end] = await screen.findAllByLabelText('Hours')
  expect(start).toHaveValue('23')
  expect(end).toHaveValue('00')
  fireEvent.change(end, { target: { value: '01' } })
  fireEvent.blur(end)
  fireEvent.click(screen.getByRole('button', { name: 'Apply' }))
  expect(onSubmit).toHaveBeenCalledWith({
    from: value.from,
    to: '2026-12-15T20:00:00.000Z',
    isHelper: false,
  })
})

test.each([
  ['00:30', '01:30', 1, '31', '00:30', '01:31'],
  ['00:00', '00:30', 1, '31', '00:00', '00:31'],
  ['00:45', '01:15', 0, '45', '00:45', '01:15'],
  ['00:45', '01:15', 1, '15', '00:45', '01:15'],
] as const)(
  'preserves Madrid fall-back instants for %s to %s on input %i',
  async (from, to, index, minute, expectedFrom, expectedTo) => {
    const utc = (hm: string) => `2026-10-25T${hm}:00.000Z`
    localStorage.setItem(LOCAL_STORAGE_KEYS.UI_TIMEZONE, JSON.stringify('Europe/Madrid'))
    const onSubmit = vi.fn()
    const value = { from: utc(from), to: utc(to) }
    const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })
    queryClient.setQueryData(projectKeys.detail('default'), { ref: 'default' })
    customRender(
      <TimezoneProvider>
        <LogsDatePicker variant="report" value={value} helpers={[]} onSubmit={onSubmit} />
      </TimezoneProvider>,
      { queryClient }
    )
    fireEvent.click(await screen.findByRole('button', { name: /25 Oct, 02:.*25 Oct, 02:/ }))
    const input = (await screen.findAllByLabelText('Minutes'))[index]
    fireEvent.change(input, { target: { value: minute } })
    fireEvent.blur(input)
    fireEvent.click(await screen.findByRole('button', { name: 'Apply' }))
    expect(onSubmit).toHaveBeenCalledWith({
      from: utc(expectedFrom),
      to: utc(expectedTo),
      isHelper: false,
    })
  }
)
