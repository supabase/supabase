import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { CopyEnvButton } from './CopyEnvButton'
import { getDecryptedValue } from '@/data/vault/vault-secret-decrypted-value-query'
import { customRender } from '@/tests/lib/custom-render'

vi.mock('@/data/vault/vault-secret-decrypted-value-query', () => ({
  getDecryptedValue: vi.fn(),
}))

vi.mock('@/hooks/misc/useSelectedProject', () => ({
  useSelectedProjectQuery: () => ({ data: { ref: 'default', connectionString: null } }),
}))

const serverOptions = [
  { name: 'warehouse', secureEntry: false },
  { name: 'vault_token', secureEntry: true },
]
const values = { warehouse: 'bucket', vault_token: 'secret-id' }

describe('CopyEnvButton', () => {
  const writeText = vi.fn()

  beforeEach(() => {
    writeText.mockReset().mockResolvedValue(undefined)
    vi.spyOn(document, 'hasFocus').mockReturnValue(true)
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('stops loading when a secret cannot be decrypted', async () => {
    vi.mocked(getDecryptedValue).mockRejectedValue(new Error('Failed to decrypt'))
    customRender(<CopyEnvButton serverOptions={serverOptions} values={values} />)

    const button = screen.getByRole('button', { name: 'Copy all' })
    await userEvent.click(button)

    await waitFor(() => expect(button).toBeEnabled())
    expect(writeText).not.toHaveBeenCalled()
  })
})
