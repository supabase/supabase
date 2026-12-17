import dayjs from 'dayjs'
import { describe, expect, it } from 'vitest'

import type { JitUserRuleDraft } from './JitDbAccess.types'
import {
  computeStatusFromGrants,
  createEmptyGrant,
  getAssignableJitRoleOptions,
  getInvalidIpRangeRows,
  getJitExpiryDisplay,
  getJitIpRanges,
  getJitMemberOptions,
  mapJitMembersToUserRules,
  serializeDraftRolesForGrantMutation,
} from './JitDbAccess.utils'
import type { PgRole } from '@/data/database-roles/database-roles-query'
import type { OrganizationMembersData } from '@/data/organizations/organization-members-query'

describe('jitDbAccess.utils', () => {
  it('computes active and expired status counts including IP counts', () => {
    const activeGrant = {
      ...createEmptyGrant('role_active'),
      enabled: true,
      hasExpiry: true,
      expiry: dayjs().add(1, 'day').toISOString(),
      ipRanges: [{ value: '192.0.2.0/24' }],
    }

    const expiredGrant = {
      ...createEmptyGrant('role_expired'),
      enabled: true,
      hasExpiry: true,
      expiry: dayjs().subtract(1, 'day').toISOString(),
      ipRanges: [{ value: '203.0.113.0/24' }],
    }

    const perpetualGrant = {
      ...createEmptyGrant('role_never'),
      enabled: true,
      hasExpiry: false,
      expiryMode: 'never' as const,
      expiry: '',
    }

    expect(computeStatusFromGrants([activeGrant, expiredGrant, perpetualGrant])).toEqual({
      active: 2,
      expired: 1,
      activeIp: 1,
      expiredIp: 1,
    })
  })

  it('returns invalid CIDRs from repeated input rows', () => {
    expect(
      getInvalidIpRangeRows([
        { value: '192.0.2.0/24' },
        { value: 'not-a-cidr' },
        { value: '10.0.0.1/33' },
        { value: '2001:db8::/64' },
        { value: '2001:db8::/129' },
      ])
    ).toEqual(['not-a-cidr', '10.0.0.1/33', '2001:db8::/129'])
  })
})

describe('getJitExpiryDisplay', () => {
  const now = dayjs('2026-12-16T12:00:00')

  it('treats a grant without an expiry as never expiring', () => {
    expect(getJitExpiryDisplay({ hasExpiry: false, expiry: '' }, now)).toEqual({ kind: 'never' })
  })

  it('describes a future expiry relative to now with a capitalized lead', () => {
    expect(
      getJitExpiryDisplay({ hasExpiry: true, expiry: now.add(6, 'day').toISOString() }, now)
    ).toEqual({ kind: 'active', relative: 'In 6 days', absolute: '22 Dec, 12:00' })
  })

  it('marks a past expiry as expired and keeps the relative time lowercase', () => {
    expect(
      getJitExpiryDisplay({ hasExpiry: true, expiry: now.subtract(2, 'day').toISOString() }, now)
    ).toEqual({ kind: 'expired', relative: '2 days ago', absolute: '14 Dec, 12:00' })
  })

  it('adds the year when the expiry falls in another year', () => {
    expect(
      getJitExpiryDisplay(
        { hasExpiry: true, expiry: dayjs('2027-01-20T09:30:00').toISOString() },
        now
      )
    ).toMatchObject({ kind: 'active', absolute: '20 Jan 2027, 09:30' })
  })
})

describe('getJitIpRanges', () => {
  it('drops the blank placeholder row a grant without IP restrictions carries', () => {
    expect(getJitIpRanges({ ipRanges: [{ value: '' }] })).toEqual([])
    expect(getJitIpRanges({ ipRanges: [{ value: ' 192.0.2.0/24 ' }, { value: '' }] })).toEqual([
      '192.0.2.0/24',
    ])
  })
})

describe('mapJitMembersToUserRules', () => {
  const jitMember = (userId: string, primaryEmail: string | null = null) => ({
    user_id: userId,
    primary_email: primaryEmail,
    invite_id: null,
    expires_at: null,
    user_roles: [{ role: 'postgres' }],
  })
  const projectMember = { user_id: 'user-1', primary_email: 'one@example.com', username: 'one' }
  const organizationMember = {
    gotrue_id: 'user-2',
    primary_email: 'two@example.com',
    username: 'two',
  } as OrganizationMembersData[number]

  it('names a rule owner from the project, then the organization, then the rule itself', () => {
    const rules = mapJitMembersToUserRules(
      [jitMember('user-1'), jitMember('user-2'), jitMember('user-3', 'three@example.com')],
      [projectMember],
      [],
      { organizationMembers: [organizationMember] }
    )

    expect(rules.map(({ email, name }) => ({ email, name }))).toEqual([
      { email: 'one@example.com', name: 'one' },
      { email: 'two@example.com', name: 'two' },
      { email: 'three@example.com', name: undefined },
    ])
  })

  it('falls back to the user ID only when nothing else identifies the owner', () => {
    const [rule] = mapJitMembersToUserRules([jitMember('user-3')], [], [], {
      organizationMembers: [],
    })
    expect(rule.email).toBe('user-3')
  })

  it('flags an owner who is in neither the project nor the organization', () => {
    const rules = mapJitMembersToUserRules(
      [jitMember('user-1'), jitMember('user-2'), jitMember('user-3', 'three@example.com')],
      [projectMember],
      [],
      { organizationMembers: [organizationMember], areMembershipsLoaded: true }
    )

    expect(rules.map((rule) => rule.isFormerMember)).toEqual([false, false, true])
  })

  it('does not flag anyone until both member lists have loaded successfully', () => {
    // Cached lists can still be present after a failed refetch, so data alone is not enough
    const rules = mapJitMembersToUserRules([jitMember('user-3')], [projectMember], [], {
      organizationMembers: [organizationMember],
    })

    expect(rules[0].isFormerMember).toBe(false)
  })
})

describe('serializeDraftRolesForGrantMutation', () => {
  it('serializes role expiry and IP restrictions for grant mutation payload', () => {
    const expiry = '2026-06-01T12:00:00.000Z'
    const draft: JitUserRuleDraft = {
      memberId: 'user-1',
      grants: [
        {
          ...createEmptyGrant('postgres'),
          enabled: true,
          branchesOnly: true,
          hasExpiry: true,
          expiryMode: 'custom',
          expiry,
          ipRanges: [{ value: '192.0.2.0/24' }, { value: '   ' }, { value: '2001:db8::/64' }],
        },
        {
          ...createEmptyGrant('supabase_read_only_user'),
          enabled: true,
          hasExpiry: false,
          expiryMode: 'never',
          expiry: '',
        },
        {
          ...createEmptyGrant('ignored_disabled'),
          enabled: false,
        },
      ],
    }

    expect(serializeDraftRolesForGrantMutation(draft)).toEqual([
      {
        role: 'postgres',
        branches_only: true,
        expires_at: dayjs(expiry).unix(),
        allowed_networks: {
          allowed_cidrs: [{ cidr: '192.0.2.0/24' }],
          allowed_cidrs_v6: [{ cidr: '2001:db8::/64' }],
        },
      },
      {
        role: 'supabase_read_only_user',
      },
    ])
  })
})

describe('getJitMemberOptions', () => {
  it('excludes invited org members without gotrue IDs from selectable options', () => {
    const organizationMembers: OrganizationMembersData = [
      {
        gotrue_id: 'de305d54-75b4-431b-adb2-eb6b9e546014',
        avatar_url: null,
        primary_email: 'active@example.com',
        username: 'Active User',
        is_sso_user: false,
        mfa_enabled: false,
        metadata: {},
        role_ids: [],
      },
      {
        gotrue_id: '',
        avatar_url: null,
        invited_id: 123,
        invited_at: '2026-03-01T00:00:00.000Z',
        primary_email: 'expired-invite@example.com',
        username: 'e',
        is_sso_user: false,
        mfa_enabled: false,
        metadata: {},
        role_ids: [],
      },
    ]

    expect(getJitMemberOptions(organizationMembers, [])).toEqual([
      {
        id: 'de305d54-75b4-431b-adb2-eb6b9e546014',
        email: 'active@example.com',
        name: 'Active User',
      },
    ])
  })
})

describe('getAssignableJitRoleOptions', () => {
  const role = (name: string, overrides: Partial<PgRole> = {}): PgRole => ({
    id: 1,
    name,
    isSuperuser: false,
    canCreateDb: false,
    canCreateRole: false,
    inheritRole: true,
    canLogin: true,
    isReplicationRole: false,
    canBypassRls: false,
    activeConnections: 0,
    connectionLimit: 100,
    validUntil: null,
    config: {},
    comment: null,
    ...overrides,
  })

  it('leaves out Supabase support and Trusted Partner roles', () => {
    const options = getAssignableJitRoleOptions([
      role('postgres'),
      role('supabase_read_only_user'),
      role('support_ro_1a2b3c'),
      role('acme_user', { comment: '{"_supabase":{"oauth_app_id":"app"}}' }),
      role('reporting', { comment: 'Role for reporting' }),
    ])

    expect(options.map((option) => option.id)).toEqual([
      'postgres',
      'reporting',
      'supabase_read_only_user',
    ])
  })

  it('leaves out Supabase system roles, superusers, pg_ roles and roles that cannot log in', () => {
    const options = getAssignableJitRoleOptions([
      role('supabase_auth_admin'),
      role('supabase_admin'),
      role('pgbouncer'),
      role('authenticator'),
      role('anon'),
      role('pg_monitor'),
      role('root', { isSuperuser: true }),
      role('no_login', { canLogin: false }),
      role('reporting'),
    ])

    expect(options.map((option) => option.id)).toEqual(['reporting'])
  })
})
