import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Dialog, DialogContent, DialogTitle } from 'ui'
import { describe, expect, it, vi } from 'vitest'

import { UsPrivacyChoices } from './UsPrivacyChoices'

const category = (isEssential: boolean, status: boolean) => ({
  isEssential,
  services: [{ consent: { status } }],
})

const renderChoices = ({
  isAllowed = true,
  isGpcDetected = false,
  categories = [category(true, true), category(false, isAllowed)],
}: {
  isAllowed?: boolean
  isGpcDetected?: boolean
  categories?: ReturnType<typeof category>[] | null
} = {}) => {
  const onSave = vi.fn()
  render(
    <Dialog open>
      <DialogContent>
        <DialogTitle>Your Privacy Choices</DialogTitle>
        <UsPrivacyChoices
          categories={categories}
          isGpcDetected={isGpcDetected}
          onSave={onSave}
          onCancel={vi.fn()}
        />
      </DialogContent>
    </Dialog>
  )
  return { onSave, user: userEvent.setup() }
}

const toggle = () => screen.getByRole('switch', { name: /allow sale and sharing/i })

describe('UsPrivacyChoices', () => {
  it('shows the current opt-in state', () => {
    renderChoices()

    expect(toggle()).toBeChecked()
    expect(screen.getByText(/currently opted in to/)).toBeInTheDocument()
  })

  it('saves an opt-out', async () => {
    const { onSave, user } = renderChoices()

    await user.click(toggle())
    expect(screen.getByText(/currently opted out of/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Save my choices' }))

    expect(onSave).toHaveBeenCalledExactlyOnceWith(false)
  })

  it('asks before overriding a GPC opt-out, and keeps it on request', async () => {
    const { onSave, user } = renderChoices({ isAllowed: false, isGpcDetected: true })
    expect(screen.getByText(/detected your Global Privacy Control signal/)).toBeInTheDocument()

    await user.click(toggle())
    expect(screen.getByRole('button', { name: 'Save my choices' })).toBeDisabled()
    expect(screen.getByText(/currently opted out of/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Keep my opt-out' }))

    expect(toggle()).not.toBeChecked()
    await user.click(screen.getByRole('button', { name: 'Save my choices' }))
    expect(onSave).toHaveBeenCalledExactlyOnceWith(false)
  })

  it('opts in over GPC after confirmation', async () => {
    const { onSave, user } = renderChoices({ isAllowed: false, isGpcDetected: true })

    await user.click(toggle())
    await user.click(screen.getByRole('button', { name: 'Confirm' }))
    await user.click(screen.getByRole('button', { name: 'Save my choices' }))

    expect(onSave).toHaveBeenCalledExactlyOnceWith(true)
  })

  it('keeps the notice and email opt-out when settings fail to load', () => {
    renderChoices({ categories: null })

    expect(screen.getByText('Unable to Load Privacy Settings')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'privacy@supabase.com' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Save my choices' })).not.toBeInTheDocument()
  })
})
