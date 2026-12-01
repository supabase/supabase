import { fireEvent, screen, within } from '@testing-library/react'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { expect, test } from 'vitest'

import { PartnerTokenAccessFixture } from './partner-access.fixture'
import { customRender } from '@/tests/lib/custom-render'

mockAnimationsApi()

test('keeps the pending partner design reviewable with a large access list', async () => {
  customRender(<PartnerTokenAccessFixture showLargeList />)
  fireEvent.click(screen.getByRole('switch', { name: 'Allow token access' }))
  const dialog = await screen.findByRole('alertdialog')
  expect(dialog).toHaveTextContent('98 members and 2 apps')
  fireEvent.click(within(dialog).getByRole('button', { name: 'Who will regain access?' }))
  expect(within(dialog).getByText('member-98@example.com')).toBeInTheDocument()
  expect(within(dialog).getByText('Example Partner')).toBeInTheDocument()
  fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
  expect(screen.getByRole('switch', { name: 'Allow token access' })).not.toBeChecked()
})
