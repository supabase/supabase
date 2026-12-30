import type { OAuthClient } from '@supabase/supabase-js'
import { describe, expect, it } from 'vitest'

import { filterOAuthApps } from './oauthApps.utils'

const client: OAuthClient = {
  client_id: 'client-123',
  client_name: 'Project Console',
  client_type: 'public',
  registration_type: 'manual',
  token_endpoint_auth_method: 'none',
  redirect_uris: ['https://example.com/callback'],
  grant_types: ['authorization_code'],
  response_types: ['code'],
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
}

const apps: OAuthClient[] = [
  client,
  { ...client, client_id: 'client-456', client_name: 'Reports', registration_type: 'dynamic' },
]

describe('filterOAuthApps', () => {
  it.each(['  client-123 ', ' PROJECT console '])(
    'ignores surrounding whitespace in a pasted search for %j',
    (searchString) => {
      expect(filterOAuthApps({ apps, searchString })).toEqual([client])
    }
  )

  it('keeps the registration filter active when the search is only whitespace', () => {
    expect(filterOAuthApps({ apps, searchString: '  ', registrationTypes: ['manual'] })).toEqual([
      client,
    ])
  })
})
