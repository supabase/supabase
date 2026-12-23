import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Button } from 'ui'
import { expect, it } from 'vitest'

import { useGenerateSettingsMenu } from './SettingsMenu.utils'
import { ShortcutsReferenceSheet } from '@/components/ui/GlobalShortcuts/ShortcutsReferenceSheet'
import { ProductMenu } from '@/components/ui/ProductMenu'
import { ProductMenuShortcuts } from '@/components/ui/ProductMenu/ProductMenuShortcuts'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { createMockProfile, createMockProfileContext } from '@/tests/lib/profile-helpers'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

function SettingsShortcuts() {
  const menu = useGenerateSettingsMenu()
  const [open, setOpen] = useState(false)

  return (
    <>
      <ProductMenuShortcuts menu={menu} />
      <ProductMenu page="general" menu={menu} />
      <Button onClick={() => setOpen(true)}>Show shortcuts</Button>
      <ShortcutsReferenceSheet open={open} onOpenChange={setOpen} />
    </>
  )
}

it('shows the Service Versions shortcut and navigates with S then V', async () => {
  mockProjectGrantContext({ ref: 'default' })
  const user = userEvent.setup()
  const { router } = customRender(<SettingsShortcuts />, {
    initialUrl: '/project/default/settings/general',
    profileContext: createMockProfileContext({
      profile: createMockProfile({ disabled_features: ['project_settings:database_upgrades'] }),
    }),
    authContext: createMockAuthContext(),
  })

  const link = screen.getByRole('link', { name: 'Service Versions' })
  act(() => link.focus())
  const tooltip = await screen.findByRole('tooltip')
  expect(tooltip).toHaveTextContent('Go to Service Versions')
  expect(within(tooltip).getByText('S')).toBeInTheDocument()
  expect(within(tooltip).getByText('V')).toBeInTheDocument()

  await user.click(link)
  await waitFor(() =>
    expect(router.state.location.href).toBe('/project/default/settings/service-versions')
  )
  await user.click(screen.getByRole('button', { name: 'Show shortcuts' }))
  const dialog = screen.getByRole('dialog')
  expect(await within(dialog).findByText('Go to Service Versions')).toBeInTheDocument()
  await user.keyboard('{Escape}')
  await user.click(screen.getByRole('link', { name: 'General' }))
  await waitFor(() => expect(router.state.location.href).toBe('/project/default/settings/general'))
  await user.keyboard('sv')
  await waitFor(() =>
    expect(router.state.location.href).toBe('/project/default/settings/service-versions')
  )
})
