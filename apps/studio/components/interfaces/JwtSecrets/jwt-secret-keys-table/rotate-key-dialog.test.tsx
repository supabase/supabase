import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Dialog, DialogContent } from 'ui'
import { describe, expect, it, vi } from 'vitest'

import { RotateKeyDialog } from './rotate-key-dialog'
import type { JWTAlgorithm, JWTSigningKey } from '@/data/jwt-signing-keys/jwt-signing-keys-query'
import { customRender as render } from '@/tests/lib/custom-render'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

vi.mock('common', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('common')
  return { ...actual, useIsLoggedIn: () => true, useParams: () => ({ ref: 'project-ref' }) }
})

const buildKey = (algorithm: JWTAlgorithm, status: JWTSigningKey['status']): JWTSigningKey => ({
  id: `${algorithm}-${status}`,
  algorithm,
  status,
  public_jwk: null,
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
})

const renderDialog = (standbyAlgorithm: JWTAlgorithm) => {
  mockProjectGrantContext({ ref: 'project-ref' })
  render(
    <Dialog open>
      <DialogContent>
        <RotateKeyDialog
          projectRef="project-ref"
          standbyKey={buildKey(standbyAlgorithm, 'standby')}
          inUseKey={buildKey('ES256', 'in_use')}
          onClose={vi.fn()}
        />
      </DialogContent>
    </Dialog>
  )
}

const confirmBaseStatements = async () => {
  await userEvent.click(screen.getByRole('checkbox', { name: /picked up the standby key/ }))
  await userEvent.click(screen.getByRole('checkbox', { name: /explicitly revoke/ }))
}

const getRotateButton = () => screen.getByRole('button', { name: 'Rotate signing key' })

describe('RotateKeyDialog', () => {
  it.each(['ES384', 'ES512'] as const)(
    'requires confirming SDK support before rotating to an %s key',
    async (algorithm) => {
      renderDialog(algorithm)
      await confirmBaseStatements()

      expect(getRotateButton()).toBeDisabled()

      await userEvent.click(screen.getByRole('checkbox', { name: /Supabase SDKs/ }))

      await waitFor(() => expect(getRotateButton()).toBeEnabled())
    }
  )

  it('does not ask about SDK versions when rotating to an ES256 key', async () => {
    renderDialog('ES256')
    await confirmBaseStatements()

    expect(screen.queryByRole('checkbox', { name: /Supabase SDKs/ })).not.toBeInTheDocument()
    await waitFor(() => expect(getRotateButton()).toBeEnabled())
  })
})
