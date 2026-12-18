import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { PrivacySettings, PrivacySettingsLabel } from '.'

const service = (id: string, status: boolean) => ({ id, consent: { status } })

const consent = vi.hoisted(() => ({
  categories: null as unknown,
  updateServices: vi.fn(),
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
    Reflect.deleteProperty(navigator, 'globalPrivacyControl')
  })

  it('opts a US visitor out of every non-essential service', async () => {
    document.cookie = '_sb_country=US'
    const user = await openModal()

    expect(screen.getByRole('heading', { name: 'Your privacy choices' })).toBeInTheDocument()
    await user.click(screen.getByRole('switch', { name: /allow sale and sharing/i }))
    await user.click(screen.getByRole('button', { name: 'Save' }))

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
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(consent.updateServices).toHaveBeenCalledExactlyOnceWith([
      { serviceId: 'a1', status: true },
      { serviceId: 'a2', status: true },
    ])
  })

  it("asks before opting in over the browser's GPC signal", async () => {
    Object.defineProperty(navigator, 'globalPrivacyControl', { value: true, configurable: true })
    document.cookie = '_sb_country=US'
    consent.categories = [
      {
        slug: 'analytics',
        label: 'Analytics',
        description: '',
        isEssential: false,
        services: [service('a1', false)],
      },
    ]
    const user = await openModal()

    expect(screen.getByText(/detected your Global Privacy Control signal/)).toBeInTheDocument()
    await user.click(screen.getByRole('switch', { name: /allow sale and sharing/i }))
    expect(screen.getByRole('button', { name: 'Keep my opt-out' })).toBeInTheDocument()
  })

  it.each([
    ['an unknown country', undefined],
    ['an EU country', 'DE'],
    ['the UK', 'GB'],
  ])('shows per-category settings for %s', async (_, country) => {
    if (country) document.cookie = `_sb_country=${country}`
    await openModal()

    expect(screen.getByRole('heading', { name: 'Privacy settings' })).toBeInTheDocument()
    expect(screen.queryByText(/allow sale and sharing/i)).not.toBeInTheDocument()
  })

  it.each([
    ['moves to the UK', 'GB'],
    ['loses its country', ''],
  ])(
    'shows the default label and per-category settings when a US visitor %s',
    async (_, country) => {
      document.cookie = '_sb_country=US'
      const user = userEvent.setup()
      render(
        <PrivacySettings>
          <PrivacySettingsLabel />
        </PrivacySettings>
      )
      expect(
        screen.getByRole('button', { name: 'Do Not Sell or Share My Personal Information' })
      ).toBeInTheDocument()

      document.cookie = country ? `_sb_country=${country}` : '_sb_country=; max-age=0'
      await user.click(screen.getByRole('button'))

      expect(screen.getByRole('heading', { name: 'Privacy settings' })).toBeInTheDocument()
      expect(screen.queryByText(/allow sale and sharing/i)).not.toBeInTheDocument()
      expect(screen.getByText('Privacy Settings')).toBeInTheDocument()
    }
  )

  it('updates the label when the tab becomes visible with a new country', async () => {
    document.cookie = '_sb_country=DE'
    render(
      <PrivacySettings>
        <PrivacySettingsLabel />
      </PrivacySettings>
    )
    expect(screen.getByRole('button', { name: 'Privacy Settings' })).toBeInTheDocument()

    document.cookie = '_sb_country=US'
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })

    expect(
      screen.getByRole('button', { name: 'Do Not Sell or Share My Personal Information' })
    ).toBeInTheDocument()
  })

  it('keeps per-category settings for non-US visitors', async () => {
    document.cookie = '_sb_country=DE'
    const user = await openModal()

    expect(screen.getByRole('heading', { name: /privacy settings/i })).toBeInTheDocument()
    expect(screen.getByText('Analytics')).toBeInTheDocument()
    expect(screen.queryByText(/allow sale and sharing/i)).not.toBeInTheDocument()

    const essential = screen.getByRole('switch', { name: 'Essential' })
    expect(essential).toHaveAttribute('aria-disabled', 'true')
    expect(essential).toHaveAccessibleDescription(/required for the site to work/i)
    essential.focus()
    await user.keyboard(' ')
    expect(essential).toBeChecked()
  })

  it('only saves per-category changes that differ from the saved choices', async () => {
    document.cookie = '_sb_country=DE'
    const user = await openModal()
    const analytics = screen.getByRole('switch', { name: 'Analytics' })
    const save = screen.getByRole('button', { name: 'Save' })

    expect(save).toBeDisabled()
    await user.click(analytics)
    expect(save).toBeEnabled()
    await user.click(analytics)
    expect(save).toBeDisabled()
    expect(consent.updateServices).not.toHaveBeenCalled()

    await user.click(analytics)
    await user.click(save)
    expect(consent.updateServices).toHaveBeenCalledExactlyOnceWith([
      { serviceId: 'a1', status: false },
      { serviceId: 'a2', status: false },
    ])
  })

  it('saves an explicit off for a partly accepted category', async () => {
    document.cookie = '_sb_country=DE'
    consent.categories = [
      {
        slug: 'analytics',
        label: 'Analytics',
        description: '',
        isEssential: false,
        services: [service('a1', true), service('a2', false)],
      },
    ]
    const user = await openModal()
    const analytics = screen.getByRole('switch', { name: 'Analytics' })
    const save = screen.getByRole('button', { name: 'Save' })

    expect(save).toBeDisabled()
    await user.click(analytics)
    await user.click(analytics)
    await user.click(save)
    expect(consent.updateServices).toHaveBeenCalledExactlyOnceWith([
      { serviceId: 'a1', status: false },
      { serviceId: 'a2', status: false },
    ])
  })

  it.each(['Cancel', 'Escape', 'Close'])('discards per-category changes on %s', async (dismiss) => {
    document.cookie = '_sb_country=DE'
    const user = await openModal()
    await user.click(screen.getByRole('switch', { name: 'Analytics' }))

    if (dismiss === 'Escape') await user.keyboard('{Escape}')
    else await user.click(screen.getByRole('button', { name: dismiss }))

    await user.click(screen.getByRole('button', { name: 'Privacy' }))
    expect(screen.getByRole('switch', { name: 'Analytics' })).toBeChecked()
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
    expect(consent.updateServices).not.toHaveBeenCalled()
  })
})
