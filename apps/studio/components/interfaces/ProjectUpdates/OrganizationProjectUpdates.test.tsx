import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it, vi } from 'vitest'

import { OrganizationProjectUpdates } from './OrganizationProjectUpdates'
import { useUpdatePreview } from './preview'
import { customRender } from '@/tests/lib/custom-render'

const pagination = vi.hoisted(() => ({ hasNextPage: false }))
beforeEach(() => {
  pagination.hasNextPage = false
})

vi.mock('@/data/projects/org-projects-infinite-query', () => ({
  useOrgProjectsInfiniteQuery: () => ({
    data: { pages: [{ projects: [{ ref: 'comparison-project', name: 'Production' }] }] },
    isPending: false,
    isError: false,
    hasNextPage: pagination.hasNextPage,
  }),
}))

it('switches between announced updates and weekly windows for the same projects', async () => {
  const user = userEvent.setup()
  function ChangeSchedule() {
    const preview = useUpdatePreview('comparison-project')
    return (
      <button
        type="button"
        tabIndex={0}
        onClick={() => preview.patch({ schedule: { day: 2, start: '06:00' } })}
      >
        Change project schedule
      </button>
    )
  }
  customRender(
    <>
      <ChangeSchedule />
      <OrganizationProjectUpdates slug="test-org" />
    </>
  )
  expect(screen.getByRole('columnheader', { name: 'Update time (UTC)' })).toBeVisible()
  await user.click(screen.getByRole('radio', { name: 'Timeline' }))
  expect(screen.queryByRole('columnheader', { name: 'Update time (UTC)' })).not.toBeInTheDocument()
  expect(screen.getByRole('img', { name: 'Sunday 06:00 to 09:00 UTC' })).toBeVisible()
  expect(screen.getByRole('link', { name: 'Updates for Production' })).toHaveAttribute(
    'href',
    '/project/comparison-project/settings/updates'
  )
  expect(screen.getByRole('link', { name: 'Updates for Production' })).toHaveClass('w-6.5')
  expect(screen.getAllByRole('table')).toHaveLength(1)
  await waitFor(() =>
    expect(screen.getByRole('combobox', { name: 'Timeline range' })).toHaveTextContent('Sundays')
  )
  expect(screen.getByRole('columnheader', { name: 'Time of day in UTC' })).toBeVisible()
  expect(screen.getByRole('img', { name: 'Sunday 06:00 to 09:00 UTC' })).toBeVisible()
  await user.click(screen.getByRole('combobox', { name: 'Timeline range' }))
  expect(
    within(screen.getByRole('group', { name: 'Affected' })).getByRole('option', {
      name: 'Sundays',
    })
  ).toBeVisible()
  expect(
    within(screen.getByRole('group', { name: 'Unaffected' })).getByRole('option', {
      name: 'Mondays',
    })
  ).toBeVisible()
  await user.click(screen.getByRole('option', { name: 'Mondays' }))
  expect(screen.getByRole('heading', { name: 'No update windows on Mondays' })).toBeVisible()
  await user.click(screen.getByRole('combobox', { name: 'Timeline range' }))
  await user.click(screen.getByRole('option', { name: 'Full week' }))
  expect(screen.getByRole('img', { name: 'Sunday 06:00 to 09:00 UTC' })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Change project schedule' }))
  expect(screen.getByRole('combobox', { name: 'Timeline range' })).toHaveTextContent('Full week')
  await user.click(screen.getByRole('radio', { name: 'List' }))
  expect(screen.getByRole('columnheader', { name: 'Update time (UTC)' })).toBeVisible()
  expect(screen.queryByRole('img', { name: 'Sunday 06:00 to 09:00 UTC' })).not.toBeInTheDocument()
})

it('keeps the full week when more projects have not loaded', async () => {
  pagination.hasNextPage = true
  const user = userEvent.setup()
  customRender(<OrganizationProjectUpdates slug="test-org" />)
  await user.click(screen.getByRole('radio', { name: 'Timeline' }))
  expect(await screen.findByRole('combobox', { name: 'Timeline range' })).toHaveTextContent(
    'Full week'
  )
  expect(screen.queryByRole('columnheader', { name: 'Time of day in UTC' })).not.toBeInTheDocument()
})
