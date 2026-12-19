import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { ActionPanel } from './action-panel'

const { mockShortcut } = vi.hoisted(() => ({
  mockShortcut: vi.fn(({ children }: any) => <div data-testid="shortcut">{children}</div>),
}))

vi.mock('@/components/ui/Shortcut', () => ({
  Shortcut: mockShortcut,
}))

describe('ActionPanel', () => {
  it('wraps the action button with a shortcut when one is provided', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()

    render(
      <ActionPanel
        title="Create standby key"
        description="Set up a new key."
        buttonLabel="Create Standby Key"
        onClick={onClick}
        loading={false}
        shortcutId={'jwt-keys.create-standby'}
      />
    )

    expect(mockShortcut).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'jwt-keys.create-standby',
        onTrigger: onClick,
        options: { enabled: true },
      }),
      undefined
    )

    await user.click(screen.getByRole('button', { name: 'Create Standby Key' }))

    expect(onClick).toHaveBeenCalled()
  })
})
