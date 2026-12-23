import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { platformComponents as components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { UrlSigningKeys } from './UrlSigningKeys'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

type ListJwksResponse = components['schemas']['ListJwksResponse_Output']
type Jwk = ListJwksResponse['data'][number]
type CreateStandbyJwkResponse = components['schemas']['CreateStandbyJwkResponse_Output']
type ToggleJwkResponse = components['schemas']['ToggleJwkResponse_Output']

const mockTrack = vi.hoisted(() => vi.fn())
const mockPermissions = vi.hoisted(() => ({ can: true }))

vi.mock('@/lib/constants', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/constants')>()),
  IS_PLATFORM: true,
}))
vi.mock('@/lib/telemetry/track', () => ({ useTrack: () => mockTrack }))
vi.mock('@/hooks/misc/useCheckPermissions', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/hooks/misc/useCheckPermissions')>()),
  useAsyncCheckPermissions: () => ({ can: mockPermissions.can, isLoading: false, isSuccess: true }),
}))
vi.mock('@/hooks/misc/useSelectedProject', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/hooks/misc/useSelectedProject')>()),
  useIsProjectActive: () => true,
}))

mockAnimationsApi()

const ACTIVE: Jwk = { kid: 'active-key', kind: 'storage-url-signing-key', type: 'EC', active: true }
const STANDBY: Jwk = {
  kid: 'standby-key',
  kind: 'storage-url-standby-key',
  type: 'oct',
  active: true,
}
const REVOKED: Jwk = {
  kid: 'revoked-key',
  kind: 'storage-url-standby-key',
  type: 'EC',
  active: false,
}

const mockKeys = (keys: Jwk[]) =>
  addAPIMock({
    method: 'get',
    path: '/platform/storage/:ref/jwks',
    response: () => HttpResponse.json<ListJwksResponse>({ data: keys }),
  })

const getRow = async (kid: string) => {
  const row = (await screen.findByText(kid)).closest('tr')
  if (!row) throw new Error(`No table row for key ${kid}`)
  return within(row)
}

describe('UrlSigningKeys', () => {
  beforeEach(() => {
    mockTrack.mockClear()
    mockPermissions.can = true
  })

  test('groups keys by role and labels their algorithms', async () => {
    mockKeys([ACTIVE, STANDBY, REVOKED])
    customRender(<UrlSigningKeys />)

    const active = await getRow('active-key')
    expect(active.getByText('Active')).toBeInTheDocument()
    expect(active.getByText('ES256 (ECC)')).toBeInTheDocument()

    const standby = await getRow('standby-key')
    expect(standby.getByText('Standby')).toBeInTheDocument()
    expect(standby.getByText('HS512 (Shared secret)')).toBeInTheDocument()

    const revoked = await getRow('revoked-key')
    expect(revoked.getByText('Revoked')).toBeInTheDocument()
  })

  test('shows no permission state without storage admin read access', async () => {
    mockPermissions.can = false
    customRender(<UrlSigningKeys />)

    expect(await screen.findByText(/need additional permissions/i)).toBeInTheDocument()
    expect(screen.queryByText('Active key')).not.toBeInTheDocument()
  })

  test('disables creating a standby key while one exists', async () => {
    mockKeys([ACTIVE, STANDBY])
    customRender(<UrlSigningKeys />)

    expect(await screen.findByRole('button', { name: 'Create standby key' })).toHaveAttribute(
      'aria-disabled',
      'true'
    )
  })

  test('creates an ES256 standby key by default and tracks it', async () => {
    mockKeys([ACTIVE])
    const bodies: unknown[] = []
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/jwks/url-signing/standby',
      response: async ({ request }) => {
        bodies.push(await request.json())
        return HttpResponse.json<CreateStandbyJwkResponse>({ kid: 'new-key' }, { status: 201 })
      },
    })
    customRender(<UrlSigningKeys />)

    await userEvent.click(await screen.findByRole('button', { name: 'Create standby key' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Create standby key' }))

    await waitFor(() =>
      expect(mockTrack).toHaveBeenCalledWith('storage_url_signing_key_created', {
        algorithm: 'ES256',
      })
    )
    expect(bodies).toEqual([{ type: 'ES256' }])
  })

  test('rotates the standby key to active and tracks it', async () => {
    mockKeys([ACTIVE, STANDBY])
    const swapped: Array<string | undefined> = []
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/jwks/url-signing/standby/:kid/swap',
      response: ({ params }) => {
        swapped.push(params.kid as string | undefined)
        return HttpResponse.json<Record<string, never>>({}, { status: 201 })
      },
    })
    customRender(<UrlSigningKeys />)

    const standby = await getRow('standby-key')
    await userEvent.click(standby.getByRole('button', { name: 'Rotate key' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Rotate key' }))

    await waitFor(() =>
      expect(mockTrack).toHaveBeenCalledWith('storage_url_signing_key_updated', {
        change: 'rotated',
      })
    )
    expect(swapped).toEqual(['standby-key'])
  })

  test('revokes a standby key once its ID is typed and tracks it', async () => {
    mockKeys([ACTIVE, STANDBY])
    const bodies: unknown[] = []
    addAPIMock({
      method: 'put',
      path: '/platform/storage/:ref/jwks/:kid',
      response: async ({ request }) => {
        bodies.push(await request.json())
        return HttpResponse.json<ToggleJwkResponse>({ result: true })
      },
    })
    customRender(<UrlSigningKeys />)

    const standby = await getRow('standby-key')
    await userEvent.click(standby.getByRole('button', { name: 'More options' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Revoke key' }))

    const dialog = await screen.findByRole('dialog')
    const confirm = within(dialog).getByRole('button', { name: 'Revoke key' })

    fireEvent.click(confirm)
    expect(await within(dialog).findByText(/Value entered does not match/i)).toBeInTheDocument()
    expect(bodies).toEqual([])

    await userEvent.type(
      within(dialog).getByPlaceholderText('Type the key ID to confirm'),
      'standby-key'
    )
    fireEvent.click(confirm)

    await waitFor(() =>
      expect(mockTrack).toHaveBeenCalledWith('storage_url_signing_key_updated', {
        change: 'revoked',
      })
    )
    expect(bodies).toEqual([{ active: false }])
  })

  test('moves a revoked key back to standby and tracks it', async () => {
    mockKeys([ACTIVE, REVOKED])
    const bodies: unknown[] = []
    addAPIMock({
      method: 'put',
      path: '/platform/storage/:ref/jwks/:kid',
      response: async ({ request }) => {
        bodies.push(await request.json())
        return HttpResponse.json<ToggleJwkResponse>({ result: true })
      },
    })
    customRender(<UrlSigningKeys />)

    const revoked = await getRow('revoked-key')
    await userEvent.click(revoked.getByRole('button', { name: 'More options' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Move to standby key' }))

    await waitFor(() =>
      expect(mockTrack).toHaveBeenCalledWith('storage_url_signing_key_updated', {
        change: 'moved_to_standby',
      })
    )
    expect(bodies).toEqual([{ active: true }])
  })

  test('shows when each key was created, with a placeholder when the API omits it', async () => {
    mockKeys([{ ...ACTIVE, createdAt: '2026-01-01T00:00:00.000Z' }, STANDBY])
    customRender(<UrlSigningKeys />)

    const active = await getRow('active-key')
    expect(active.queryByText('–')).not.toBeInTheDocument()
    expect(active.getByText(/ago/)).toBeInTheDocument()

    const standby = await getRow('standby-key')
    expect(standby.getByText('–')).toBeInTheDocument()
  })

  test('deletes a revoked key once its ID is typed and tracks it', async () => {
    mockKeys([ACTIVE, REVOKED])
    const deleted: string[] = []
    addAPIMock({
      method: 'delete',
      path: '/platform/storage/:ref/jwks/:kid',
      response: ({ params }) => {
        deleted.push(String(params.kid))
        return new HttpResponse(null, { status: 204 })
      },
    })
    customRender(<UrlSigningKeys />)

    const revoked = await getRow('revoked-key')
    await userEvent.click(revoked.getByRole('button', { name: 'More options' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete key' }))

    const dialog = await screen.findByRole('dialog')
    const confirm = within(dialog).getByRole('button', { name: 'Delete key' })

    fireEvent.click(confirm)
    expect(await within(dialog).findByText(/Value entered does not match/i)).toBeInTheDocument()
    expect(deleted).toEqual([])

    await userEvent.type(
      within(dialog).getByPlaceholderText('Type the key ID to confirm'),
      'revoked-key'
    )
    fireEvent.click(confirm)

    await waitFor(() => expect(mockTrack).toHaveBeenCalledWith('storage_url_signing_key_removed'))
    expect(deleted).toEqual(['revoked-key'])
  })

  test('lets the delete dialog be dismissed mid-request without closing a newer dialog', async () => {
    mockKeys([ACTIVE, REVOKED])
    let respond: () => void = () => {}
    let requested = false
    addAPIMock({
      method: 'delete',
      path: '/platform/storage/:ref/jwks/:kid',
      response: () =>
        new Promise<Response>((resolve) => {
          requested = true
          respond = () => resolve(new HttpResponse(null, { status: 204 }))
        }),
    })
    customRender(<UrlSigningKeys />)

    const revoked = await getRow('revoked-key')
    await userEvent.click(revoked.getByRole('button', { name: 'More options' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete key' }))

    const dialog = await screen.findByRole('dialog')
    await userEvent.type(
      within(dialog).getByPlaceholderText('Type the key ID to confirm'),
      'revoked-key'
    )
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete key' }))
    await waitFor(() => expect(requested).toBe(true))

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    await userEvent.click(screen.getByRole('button', { name: 'Create standby key' }))
    expect(await screen.findByText('Create standby key', { selector: 'h2' })).toBeInTheDocument()

    respond()
    await waitFor(() => expect(mockTrack).toHaveBeenCalledWith('storage_url_signing_key_removed'))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  test('does not offer to delete standby keys', async () => {
    mockKeys([ACTIVE, STANDBY])
    customRender(<UrlSigningKeys />)

    const standby = await getRow('standby-key')
    await userEvent.click(standby.getByRole('button', { name: 'More options' }))

    expect(await screen.findByRole('menuitem', { name: 'Revoke key' })).toBeInTheDocument()
    expect(screen.queryByRole('menuitem', { name: 'Delete key' })).not.toBeInTheDocument()
  })

  test('disables moving a revoked key to standby while a standby key exists', async () => {
    mockKeys([ACTIVE, STANDBY, REVOKED])
    customRender(<UrlSigningKeys />)

    const revoked = await getRow('revoked-key')
    await userEvent.click(revoked.getByRole('button', { name: 'More options' }))

    const item = await screen.findByRole('menuitem', { name: 'Move to standby key' })
    expect(item).toHaveAttribute('aria-disabled', 'true')
  })

  test('returns focus to the create button when its dialog is cancelled', async () => {
    mockKeys([ACTIVE])
    customRender(<UrlSigningKeys />)

    const create = await screen.findByRole('button', { name: 'Create standby key' })
    await userEvent.click(create)
    const dialog = await screen.findByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(create).toHaveFocus())
  })

  test('returns focus to the rotate button when its dialog is cancelled', async () => {
    mockKeys([ACTIVE, STANDBY])
    customRender(<UrlSigningKeys />)

    const standby = await getRow('standby-key')
    const rotate = standby.getByRole('button', { name: 'Rotate key' })
    await userEvent.click(rotate)
    const dialog = await screen.findByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(rotate).toHaveFocus())
  })

  test('moves focus to the new standby key rotate button after creating one', async () => {
    let keys = [ACTIVE]
    addAPIMock({
      method: 'get',
      path: '/platform/storage/:ref/jwks',
      response: () => HttpResponse.json<ListJwksResponse>({ data: keys }),
    })
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/jwks/url-signing/standby',
      response: () => {
        keys = [ACTIVE, STANDBY]
        return HttpResponse.json<CreateStandbyJwkResponse>({ kid: 'standby-key' }, { status: 201 })
      },
    })
    customRender(<UrlSigningKeys />)

    await userEvent.click(await screen.findByRole('button', { name: 'Create standby key' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Create standby key' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    const standby = await getRow('standby-key')
    await waitFor(() => expect(standby.getByRole('button', { name: 'Rotate key' })).toHaveFocus())
  })

  test('moves focus to the new standby key rotate button after a rotation', async () => {
    let keys = [ACTIVE, STANDBY]
    addAPIMock({
      method: 'get',
      path: '/platform/storage/:ref/jwks',
      response: () => HttpResponse.json<ListJwksResponse>({ data: keys }),
    })
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/jwks/url-signing/standby/:kid/swap',
      response: () => {
        // The standby key becomes active and the previously active key becomes standby
        keys = [
          { ...STANDBY, kind: 'storage-url-signing-key' },
          { ...ACTIVE, kind: 'storage-url-standby-key' },
        ]
        return HttpResponse.json<Record<string, never>>({}, { status: 201 })
      },
    })
    customRender(<UrlSigningKeys />)

    const standby = await getRow('standby-key')
    await userEvent.click(standby.getByRole('button', { name: 'Rotate key' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Rotate key' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    const newStandby = await getRow('active-key')
    expect(newStandby.getByText('Standby')).toBeInTheDocument()
    await waitFor(() =>
      expect(newStandby.getByRole('button', { name: 'Rotate key' })).toHaveFocus()
    )
  })

  test('returns focus to the more options button when the revoke dialog is cancelled', async () => {
    mockKeys([ACTIVE, STANDBY])
    customRender(<UrlSigningKeys />)

    const standby = await getRow('standby-key')
    const moreOptions = standby.getByRole('button', { name: 'More options' })
    await userEvent.click(moreOptions)
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Revoke key' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(moreOptions).toHaveFocus())
  })
})
