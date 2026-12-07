import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { PrivacySettings } from '.'

const service = (id: string, status: boolean) => ({ id, consent: { status } })

const consent = vi.hoisted(() => ({
  categories: null as unknown,
  updateServices: vi.fn<(decisions: unknown) => Promise<boolean>>(),
}))

vi.mock('common/consent-state', () => ({ useConsentState: () => consent }))

const openModal = async () => {
  const user = userEvent.setup()
  render(<PrivacySettings>Privacy</PrivacySettings>)
  await user.click(screen.getByRole('button', { name: 'Privacy' }))
  return user
}

describe('PrivacySettings', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    consent.updateServices.mockResolvedValue(true)
    consent.categories = [
      {
        slug: 'essential',
        label: 'Essential',
        description: '',
        isEssential: true,
        services: [service('ess', true)],
      },
      {
        slug: 'analytics',
        label: 'Analytics',
        description: '',
        isEssential: false,
        services: [service('a1', true), service('a2', true)],
      },
    ]
  })

  afterEach(() => {
    document.cookie = '_sb_country=; max-age=0'
  })

  it('opts a US visitor out of every non-essential service', async () => {
    document.cookie = '_sb_country=US'
    const user = await openModal()

    expect(screen.getByRole('heading', { name: 'Your Privacy Choices' })).toBeInTheDocument()
    await user.click(screen.getByRole('switch', { name: /allow sale and sharing/i }))
    await user.click(screen.getByRole('button', { name: 'Save my choices' }))

    expect(consent.updateServices).toHaveBeenCalledExactlyOnceWith([
      { serviceId: 'a1', status: false },
      { serviceId: 'a2', status: false },
    ])
  })

  it('opts a US visitor in to every non-essential service', async () => {
    document.cookie = '_sb_country=US'
    consent.categories = [
      {
        slug: 'analytics',
        label: 'Analytics',
        description: '',
        isEssential: false,
        services: [service('a1', false), service('a2', false)],
      },
    ]
    const user = await openModal()

    await user.click(screen.getByRole('switch', { name: /allow sale and sharing/i }))
    await user.click(screen.getByRole('button', { name: 'Save my choices' }))

    expect(consent.updateServices).toHaveBeenCalledExactlyOnceWith([
      { serviceId: 'a1', status: true },
      { serviceId: 'a2', status: true },
    ])
  })

  it('keeps the modal open when an opt-out fails to save', async () => {
    document.cookie = '_sb_country=US'
    consent.updateServices.mockResolvedValue(false)
    const user = await openModal()

    await user.click(screen.getByRole('switch', { name: /allow sale and sharing/i }))
    await user.click(screen.getByRole('button', { name: 'Save my choices' }))

    expect(await screen.findByText("Couldn't save your choice")).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Your Privacy Choices' })).toBeInTheDocument()
  })

  it('treats a missing country as US', async () => {
    await openModal()

    expect(screen.getByRole('heading', { name: 'Your Privacy Choices' })).toBeInTheDocument()
  })

  it('keeps per-category settings for non-US visitors', async () => {
    document.cookie = '_sb_country=DE'
    await openModal()

    expect(screen.getByRole('heading', { name: 'Privacy Settings' })).toBeInTheDocument()
    expect(screen.getByText('Analytics')).toBeInTheDocument()
    expect(screen.queryByText(/allow sale and sharing/i)).not.toBeInTheDocument()
  })
})
