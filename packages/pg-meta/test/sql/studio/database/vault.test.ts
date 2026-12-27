import { expect, test } from 'vitest'

import { getUpdateVaultSecretSQL } from '../../../../src/sql/studio/database/vault'

test('getUpdateVaultSecretSQL clears a description when given an empty string', () => {
  const sql = getUpdateVaultSecretSQL({ id: 'secret-1', description: '' })
  expect(sql).toContain("new_description := ''")
})

test('getUpdateVaultSecretSQL omits new_description when description is undefined', () => {
  const sql = getUpdateVaultSecretSQL({ id: 'secret-1', name: 'renamed' })
  expect(sql).not.toContain('new_description')
  expect(sql).toContain("new_name := 'renamed'")
})
