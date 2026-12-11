import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Dialog, DialogContent, DialogTitle } from 'ui'
import { describe, expect, it, vi } from 'vitest'

import { UsPrivacyChoices } from './UsPrivacyChoices'

const category = (isEssential: boolean, ...statuses: boolean[]) => ({
  isEssential,
  services: statuses.map((status) => ({ consent: { status } })),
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
  const onCancel = vi.fn()
  const ui = (nextCategories: typeof categories) => (
    <Dialog open>
      <DialogContent>
        <DialogTitle>Your Privacy Choices</DialogTitle>
        <UsPrivacyChoices
          categories={nextCategories}
          isGpcDetected={isGpcDetected}
          onSave={onSave}
          onCancel={onCancel}
        />
      </DialogContent>
    </Dialog>
  )
  const { rerender } = render(ui(categories))
  return {
    onSave,
    onCancel,
    user: userEvent.setup(),
    rerender: (next: typeof categories) => rerender(ui(next)),
  }
}

const toggle = () => screen.getByRole('switch', { name: /allow sale and sharing/i })

describe('UsPrivacyChoices', () => {
  it('shows the current opt-in state', () => {
    renderChoices()

    expect(toggle()).toBeChecked()
    expect(screen.getByText(/currently opted in to/)).toBeInTheDocument()
  })

  it('saves an opt-out, and reports it only once saved', async () => {
    const { onSave, user } = renderChoices()

    await user.click(toggle())
    expect(screen.getByText(/currently opted in to/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Save my choices' }))

    expect(onSave).toHaveBeenCalledExactlyOnceWith(false)
  })

  it('opts in without a confirmation when no GPC signal is present', async () => {
    const { onSave, user } = renderChoices({ isAllowed: false })

    await user.click(toggle())
    expect(screen.queryByRole('button', { name: 'Confirm' })).not.toBeInTheDocument()
    expect(screen.queryByText(/detected your Global Privacy Control/)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Save my choices' }))

    expect(onSave).toHaveBeenCalledExactlyOnceWith(true)
  })

  it('treats partial consent as opted in', () => {
    renderChoices({ categories: [category(false, true), category(false, false)] })

    expect(toggle()).toBeChecked()
    expect(screen.getByText(/currently opted in to/)).toBeInTheDocument()
  })

  it('treats partial consent within one category as opted in', () => {
    renderChoices({ categories: [category(false, true, false)] })

    expect(toggle()).toBeChecked()
    expect(screen.getByText(/currently opted in to/)).toBeInTheDocument()
  })

  it('records an opt-out for a visitor who saves without changing the switch', async () => {
    const { onSave, user } = renderChoices({ isAllowed: false })

    await user.click(screen.getByRole('button', { name: 'Save my choices' }))

    expect(onSave).toHaveBeenCalledExactlyOnceWith(false)
  })

  it('does not widen partial consent when the switch is turned off and back on', async () => {
    const { onSave, onCancel, user } = renderChoices({
      categories: [category(false, true), category(false, false)],
    })

    await user.click(toggle())
    await user.click(toggle())
    await user.click(screen.getByRole('button', { name: 'Save my choices' }))

    expect(onSave).not.toHaveBeenCalled()
    expect(onCancel).toHaveBeenCalledOnce()
  })

  it('does not change partial consent when saved untouched', async () => {
    const { onSave, onCancel, user } = renderChoices({
      categories: [category(false, true), category(false, false)],
    })

    await user.click(screen.getByRole('button', { name: 'Save my choices' }))

    expect(onSave).not.toHaveBeenCalled()
    expect(onCancel).toHaveBeenCalledOnce()
  })

  it('shows consent that loads after the modal opens', () => {
    const { rerender } = renderChoices({ categories: null })

    rerender([category(true, true), category(false, true)])

    expect(toggle()).toBeChecked()
    expect(screen.getByText(/currently opted in to/)).toBeInTheDocument()
  })

  it('keeps an explicit opt-out when an earlier save lands while the modal is open', async () => {
    const { onSave, rerender, user } = renderChoices({ isAllowed: false })

    await user.click(toggle())
    await user.click(toggle())
    rerender([category(true, true), category(false, true)])

    expect(toggle()).not.toBeChecked()
    await user.click(screen.getByRole('button', { name: 'Save my choices' }))
    expect(onSave).toHaveBeenCalledExactlyOnceWith(false)
  })

  it('announces consent that loads after the modal opens', () => {
    const { rerender } = renderChoices({ categories: null })
    expect(screen.getByRole('status')).toBeEmptyDOMElement()

    rerender([category(true, true), category(false, false)])

    expect(screen.getByRole('status')).toHaveTextContent(/currently opted out of/)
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

  it('offers the email opt-out and privacy policy when settings fail to load', async () => {
    const { user } = renderChoices({ categories: null })

    expect(screen.getByText('Unable to Load Privacy Settings')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'privacy@supabase.com' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Other ways to opt out' }))

    expect(screen.getByRole('link', { name: 'privacy@supabase.com' })).toHaveAttribute(
      'href',
      'mailto:privacy@supabase.com'
    )
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Save my choices' })).not.toBeInTheDocument()
  })
})
