import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { LaunchWeek16BannerRegistration } from './Banners/BannerLaunchWeek16'
import { TermsDpaUpdateBannerRegistration } from './Banners/BannerTermsDpaUpdate'
import { BannerStack } from './BannerStack'
import { BannerStackProvider } from './BannerStackProvider'

afterEach(() => vi.useRealTimers())

it('shows the legal notice in front when Launch Week registers first', async () => {
  vi.setSystemTime(new Date('2026-12-10T00:00:00Z'))
  const queryClient = new QueryClient()
  const renderStack = (showLegalNotice: boolean) => (
    <QueryClientProvider client={queryClient}>
      <BannerStackProvider>
        <LaunchWeek16BannerRegistration />
        {showLegalNotice && <TermsDpaUpdateBannerRegistration />}
        <BannerStack />
      </BannerStackProvider>
    </QueryClientProvider>
  )

  const { rerender } = render(renderStack(false))
  expect(await screen.findByRole('link', { name: 'See the launches' })).toBeInTheDocument()

  rerender(renderStack(true))
  await waitFor(() => {
    expect(screen.getByRole('button', { name: 'Learn more' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'See the launches' })).not.toBeInTheDocument()
  })
})
