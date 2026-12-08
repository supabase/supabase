import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { UsageProjectName } from './UsageProjectName'
import { customRender } from '@/tests/lib/custom-render'

describe('UsageProjectName', () => {
  it('selects the project and clears the branch when clicked', async () => {
    const user = userEvent.setup()

    const { router } = customRender(
      <UsageProjectName name="My project" projectRef="project-ref" />,
      {
        initialUrl: '/org/test-org/usage?branchRef=branch-ref',
        routeId: '/_app/org/$slug/usage',
      }
    )

    await user.click(screen.getByRole('link', { name: 'My project' }))

    await waitFor(() => {
      const searchParams = new URLSearchParams(router.state.location.searchStr)
      expect(searchParams.get('projectRef')).toBe('project-ref')
      expect(searchParams.has('branchRef')).toBe(false)
    })
  })

  it('renders plain text when the project is already selected', () => {
    customRender(
      <UsageProjectName
        name="My project"
        projectRef="project-ref"
        selectedProjectRef="project-ref"
      />,
      {
        initialUrl: '/org/test-org/usage',
        routeId: '/_app/org/$slug/usage',
      }
    )

    expect(screen.getByText('My project')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'My project' })).not.toBeInTheDocument()
  })

  it('stays clickable when a different project is selected', () => {
    customRender(
      <UsageProjectName
        name="My project"
        projectRef="project-ref"
        selectedProjectRef="other-ref"
      />,
      {
        initialUrl: '/org/test-org/usage',
        routeId: '/_app/org/$slug/usage',
      }
    )

    expect(screen.getByRole('link', { name: 'My project' })).toBeInTheDocument()
  })
})
