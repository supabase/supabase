import { describe, expect, test } from 'vitest'

import {
  getCreateVaultSecretSQL,
  getUpdateVaultSecretSQL,
} from '../../../src/sql/studio/database/vault'

describe('vault SQL helpers', () => {
  test('getUpdateVaultSecretSQL includes new_description when clearing description to empty string', () => {
    const sql = getUpdateVaultSecretSQL({
      id: '11111111-1111-1111-1111-111111111111',
      secret: 'my-secret',
      description: '',
    })

    expect(sql).toContain("secret_id := '11111111-1111-1111-1111-111111111111'")
    expect(sql).toContain("new_secret := 'my-secret'")
    expect(sql).toContain("new_description := ''")
  })

  test('getUpdateVaultSecretSQL includes non-empty description and name', () => {
    const sql = getUpdateVaultSecretSQL({
      id: '11111111-1111-1111-1111-111111111111',
      name: 'API_KEY',
      description: 'Updated description',
    })

    expect(sql).toContain("new_name := 'API_KEY'")
    expect(sql).toContain("new_description := 'Updated description'")
    expect(sql).not.toContain('new_secret')
  })

  test('getUpdateVaultSecretSQL omits new_description when description is undefined', () => {
    const sql = getUpdateVaultSecretSQL({
      id: '11111111-1111-1111-1111-111111111111',
      secret: 'my-secret',
    })

    expect(sql).toContain("new_secret := 'my-secret'")
    expect(sql).not.toContain('new_description')
  })

  test('getCreateVaultSecretSQL builds expected SQL with optional fields', () => {
    const sql = getCreateVaultSecretSQL({
      secret: 'top-secret',
      name: 'MY_SECRET',
      description: 'Used for webhooks',
    })

    expect(sql).toContain("new_secret := 'top-secret'")
    expect(sql).toContain("new_name := 'MY_SECRET'")
    expect(sql).toContain("new_description := 'Used for webhooks'")
  })
})
