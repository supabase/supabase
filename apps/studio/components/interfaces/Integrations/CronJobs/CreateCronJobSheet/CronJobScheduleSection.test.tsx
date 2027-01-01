import { QueryClient } from '@tanstack/react-query'
import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { http, HttpResponse } from 'msw'
import { useForm } from 'react-hook-form'
import { Form } from 'ui'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import type { CreateCronJobForm } from './CreateCronJobSheet.constants'
import { CronJobScheduleSection } from './CronJobScheduleSection'
import type { SqlCronGenerateResponse } from '@/data/ai/sql-cron-mutation'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer } from '@/tests/lib/msw'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

mockAnimationsApi()

function ScheduleForm() {
  const form = useForm<CreateCronJobForm>({ defaultValues: { schedule: '0 0 1 * *' } })
  return (
    <Form {...form}>
      <CronJobScheduleSection form={form} supportsSeconds />
    </Form>
  )
}

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  vi.stubGlobal('scrollTo', vi.fn())
  mockProjectGrantContext({ ref: 'default' })
  addAPIMock({
    method: 'post',
    path: '/platform/pg-meta/:ref/query',
    response: () => HttpResponse.json<{ setting: string }[]>([{ setting: 'UTC' }]),
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

async function describeSchedule() {
  const response = Promise.withResolvers<SqlCronGenerateResponse>()
  const generate = vi.fn()
  mswServer.use(
    http.post('/api/ai/sql/cron-v2', async ({ request }) => {
      generate(await request.json())
      return HttpResponse.json<SqlCronGenerateResponse>(await response.promise)
    })
  )
  const queryClient = new QueryClient()
  customRender(<ScheduleForm />, { queryClient })
  await screen.findByRole('heading', { name: 'Schedule (UTC)' })

  fireEvent.click(screen.getByRole('switch'))
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Every minute' } })
  await act(() => vi.advanceTimersByTimeAsync(750))
  await waitFor(() => expect(generate).toHaveBeenCalledOnce())
  return { response, queryClient, generate }
}

async function selectMondayPreset() {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Every Monday at 2 AM' }))
  })
}

test('keeps the selected preset when a previous description finishes generating', async () => {
  const { response, queryClient } = await describeSchedule()

  await selectMondayPreset()
  response.resolve('* * * * *')
  await waitFor(() => expect(queryClient.isMutating()).toBe(0))

  expect(screen.getByRole('textbox')).toHaveValue('0 2 * * 1')
  expect(screen.getByText('0 2 * * 1')).toBeVisible()
})

test('does not resubmit a cleared description when switching back from a preset', async () => {
  const { response, generate } = await describeSchedule()
  response.resolve('* * * * *')
  expect(await screen.findByText(/will run every minute/i)).toBeVisible()

  await selectMondayPreset()
  fireEvent.click(screen.getByRole('switch'))
  await act(() => vi.advanceTimersByTimeAsync(750))

  expect(screen.getByRole('textbox')).toHaveValue('')
  expect(generate).toHaveBeenCalledOnce()
  expect(screen.getByText('0 2 * * 1')).toBeVisible()
})

test('waits for a pause when typing passes through the previous description', async () => {
  const { response, generate } = await describeSchedule()
  response.resolve('* * * * *')
  expect(await screen.findByText(/will run every minute/i)).toBeVisible()

  const input = screen.getByRole('textbox')
  const previous = 'Every minute'
  const next = 'Every minute on Mondays'
  for (const value of [previous.slice(0, -1), previous, next]) {
    fireEvent.change(input, { target: { value } })
    await act(() => vi.advanceTimersByTimeAsync(50))
  }
  expect(generate).toHaveBeenCalledOnce()

  await act(() => vi.advanceTimersByTimeAsync(750))
  expect(generate).toHaveBeenCalledTimes(2)
  expect(generate).toHaveBeenLastCalledWith({ prompt: next })
})
