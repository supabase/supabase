import dayjs from 'dayjs'
import { describe, expect, it } from 'vitest'

import type { JitUserRuleDraft } from './JitDbAccess.types'
import {
  computeStatusFromGrants,
  createEmptyGrant,
  getAssignableJitRoleOptions,
  getInvalidIpRangeRows,
  getJitMemberOptions,
  getAdminUnavailableNote,
  getMemberCardView,
  getMemberUnavailableMessage,
  getRelativeDatetimeByMode,
  serializeDraftRolesForGrantMutation,
} from './JitDbAccess.utils'
import type { PgRole } from '@/data/database-roles/database-roles-query'
import type { OrganizationMembersData } from '@/data/organizations/organization-members-query'

describe('getMemberUnavailableMessage', () => {
  it.each([
    [
      'ssl_enforcement_required',
      'Token access is unavailable because SSL enforcement is off. Contact your project’s owner or administrator to turn it on.',
    ],
    [
      'postgres_upgrade_required',
      'Token access requires Postgres 17 or later. Contact your project’s owner or administrator to upgrade.',
    ],
    ['platform_unsupported', 'Token access isn’t supported for this project.'],
    ['temporarily_unavailable', 'Unable to check token access for this project. Try again later.'],
    [undefined, 'Token access is unavailable.'],
  ])('describes %s', (reason, expected) => {
    expect(getMemberUnavailableMessage(reason)).toBe(expected)
  })
})

describe('getAdminUnavailableNote', () => {
  it.each([
    ['ssl_enforcement_required', 'SSL enforcement required'],
    ['postgres_upgrade_required', 'Postgres upgrade required'],
    ['platform_unsupported', 'Token access not supported'],
    ['temporarily_unavailable', 'Token access temporarily unavailable'],
    [undefined, 'Database token access unavailable'],
  ])('titles %s', (reason, expected) => {
    expect(getAdminUnavailableNote(reason).title).toBe(expected)
  })

  it('tells admins to contact support when the check keeps failing', () => {
    expect(getAdminUnavailableNote('temporarily_unavailable').description).toBe(
      'Unable to check token access for this project. Contact support if this persists.'
    )
  })
})

describe('getMemberCardView', () => {
  const settledMember = {
    isBranch: false,
    isLoadingPermissions: false,
    canUpdate: false,
    isLoadingConfiguration: false,
    isSuccessConfiguration: true,
    state: 'enabled' as const,
  }

  it.each([
    ['admin', { ...settledMember, canUpdate: true, state: 'disabled' as const }, 'none'],
    ['branch project', { ...settledMember, isBranch: true, state: 'disabled' as const }, 'none'],
    [
      'permissions loading',
      {
        ...settledMember,
        isLoadingPermissions: true,
        isSuccessConfiguration: false,
        state: undefined,
      },
      'loading',
    ],
    [
      'configuration loading',
      {
        ...settledMember,
        isLoadingConfiguration: true,
        isSuccessConfiguration: false,
        state: undefined,
      },
      'loading',
    ],
    ['token access enabled', settledMember, 'status'],
    ['token access disabled', { ...settledMember, state: 'disabled' as const }, 'off'],
    [
      'token access unavailable',
      { ...settledMember, state: 'unavailable' as const },
      'unavailable',
    ],
    [
      'configuration request failed or skipped without project settings access',
      { ...settledMember, isSuccessConfiguration: false, state: undefined },
      'status',
    ],
  ])('%s', (_, input, expected) => {
    expect(getMemberCardView(input)).toBe(expected)
  })
})

describe('jitDbAccess.utils', () => {
  it('returns empty expiry string for never/custom-only fallback modes', () => {
    expect(getRelativeDatetimeByMode('never')).toBe('')
    expect(getRelativeDatetimeByMode('custom')).toBe('')
  })

  it('creates future datetimes for preset expiry modes', () => {
    const inOneHour = dayjs(getRelativeDatetimeByMode('1h'))
    expect(inOneHour.isValid()).toBe(true)
    expect(inOneHour.isAfter(dayjs())).toBe(true)
  })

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
