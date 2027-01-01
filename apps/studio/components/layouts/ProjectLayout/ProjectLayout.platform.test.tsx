import { QueryClient } from '@tanstack/react-query'
import { act, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { MobileSheetProvider } from '../Navigation/NavigationBar/MobileSheetContext'
import { ProjectLayout } from './index'
import { BannerStackProvider } from '@/components/ui/BannerStack/BannerStackProvider'
import { projectKeys } from '@/data/projects/keys'
import type { Project } from '@/data/projects/project-detail-query'
import { customRender } from '@/tests/lib/custom-render'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

const quarantineHeading = { name: 'Project "Production" is quarantined' }

const renderLayout = (initialUrl: string) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  customRender(
    <BannerStackProvider>
      <MobileSheetProvider>
        <ProjectLayout product="Settings" isBlocking={false} productMenu={<span>Menu</span>}>
          <div>Page content</div>
        </ProjectLayout>
      </MobileSheetProvider>
    </BannerStackProvider>,
    { queryClient, initialUrl }
  )
  const quarantine = (ref: string) =>
    act(() => {
      queryClient.setQueryData<Project>(projectKeys.detail(ref), (old) => ({
        ...(old as Project),
        is_quarantined: true,
      }))
    })
  return { quarantine }
}

describe('ProjectLayout quarantine', () => {
  it.each([
    ['/project/default/settings/general', 'ACTIVE_HEALTHY'],
    ['/project/default/settings/api-keys', 'INACTIVE'],
  ] as const)('replaces %s and its menu when the project is %s', async (url, status) => {
    mockProjectGrantContext({ ref: 'default', status })
    const { quarantine } = renderLayout(url)
    expect(await screen.findByText('Page content')).toBeInTheDocument()
    expect(screen.getByText('Menu')).toBeInTheDocument()
    const liveRegion = screen.getByRole('status')
    expect(liveRegion).toBeEmptyDOMElement()

    quarantine('default')

    expect(await screen.findByRole('heading', quarantineHeading)).toBeInTheDocument()
    expect(screen.queryByText('Page content')).not.toBeInTheDocument()
    expect(screen.queryByText('Menu')).not.toBeInTheDocument()
    expect(liveRegion).toHaveTextContent('This project is quarantined')
  })

  it('shows the quarantine page when the project loads quarantined', async () => {
    mockProjectGrantContext({ ref: 'default', isQuarantined: true })
    renderLayout('/project/default/settings/general')

    expect(await screen.findByRole('heading', quarantineHeading)).toBeInTheDocument()
    expect(screen.queryByText('Page content')).not.toBeInTheDocument()
  })

  it("ignores another project's quarantine", async () => {
    mockProjectGrantContext({ ref: 'default' })
    const { quarantine } = renderLayout('/project/default/settings/general')
    await screen.findByText('Page content')

    quarantine('other')

    expect(screen.getByText('Page content')).toBeInTheDocument()
    expect(screen.queryByRole('heading', quarantineHeading)).not.toBeInTheDocument()
  })
})
