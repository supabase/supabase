import { describe, expect, it } from 'vitest'

import { getMemberRowHeight, matchesMfaFilter, matchesOrgRole } from './TeamSettings.utils'
import type { OrganizationRolesResponse } from '@/data/organization-members/organization-roles-query'

describe('getMemberRowHeight', () => {
  it('uses the minimum height for members with one role', () => {
    expect(getMemberRowHeight({ role_ids: [1] })).toBe(60)
  })

  it('uses the minimum height when the role list is empty or missing', () => {
    expect(getMemberRowHeight({ role_ids: [] })).toBe(60)
    expect(getMemberRowHeight({} as { role_ids: number[] })).toBe(60)
  })

  it('grows by one line per role once the roles no longer fit in the minimum height', () => {
    expect(getMemberRowHeight({ role_ids: [1, 2, 3] })).toBe(60)
    expect(getMemberRowHeight({ role_ids: [1, 2, 3, 4] })).toBe(80)
    expect(getMemberRowHeight({ role_ids: [1, 2, 3, 4, 5] })).toBe(100)
  })
})

describe('matchesMfaFilter', () => {
  const withMfa = { mfa_enabled: true }
  const withoutMfa = { mfa_enabled: false }
  const invite = { mfa_enabled: false, invited_id: 1 }

  it('keeps everyone, including pending invites, when the filter is "all"', () => {
    expect(matchesMfaFilter(withMfa, 'all')).toBe(true)
    expect(matchesMfaFilter(withoutMfa, 'all')).toBe(true)
    expect(matchesMfaFilter(invite, 'all')).toBe(true)
  })

  it('keeps only members with MFA when the filter is "enabled"', () => {
    expect(matchesMfaFilter(withMfa, 'enabled')).toBe(true)
    expect(matchesMfaFilter(withoutMfa, 'enabled')).toBe(false)
  })

  it('keeps only members without MFA when the filter is "disabled"', () => {
    expect(matchesMfaFilter(withoutMfa, 'disabled')).toBe(true)
    expect(matchesMfaFilter(withMfa, 'disabled')).toBe(false)
  })

  it('leaves pending invites out of the "enabled" and "disabled" filters', () => {
    expect(matchesMfaFilter(invite, 'enabled')).toBe(false)
    expect(matchesMfaFilter(invite, 'disabled')).toBe(false)
  })
})

describe('matchesOrgRole', () => {
  const noRole = { role_ids: [] }
  const singleRole = { role_ids: [2] }
  const anotherSingleRole = { role_ids: [3] }
  const multipleRoles = { role_ids: [1, 2, 3] }

  it('keeps everyone when roles filter is empty', () => {
    expect(matchesOrgRole(noRole, [])).toBe(true)
    expect(matchesOrgRole(singleRole, [])).toBe(true)
    expect(matchesOrgRole(anotherSingleRole, [])).toBe(true)
    expect(matchesOrgRole(multipleRoles, [])).toBe(true)
  })

  it('keeps only members who have the provided role', () => {
    expect(matchesOrgRole(noRole, [2])).toBe(false)
    expect(matchesOrgRole(singleRole, [2])).toBe(true)
    expect(matchesOrgRole(anotherSingleRole, [2])).toBe(false)
    expect(matchesOrgRole(multipleRoles, [2])).toBe(true)
  })

  it('keeps only members who have any of the provided roles', () => {
    expect(matchesOrgRole(noRole, [2, 3])).toBe(false)
    expect(matchesOrgRole(singleRole, [2, 3])).toBe(true)
    expect(matchesOrgRole(anotherSingleRole, [2, 3])).toBe(true)
    expect(matchesOrgRole(multipleRoles, [2, 3])).toBe(true)
  })

  describe('with the org roles loaded', () => {
    const buildRole = (id: number, name: string) => ({
      id,
      name,
      description: null,
      projects: [],
      base_role_id: id,
    })
    const orgRoles: OrganizationRolesResponse = {
      org_scoped_roles: [buildRole(3, 'Developer'), buildRole(5, 'No-access')],
      project_scoped_roles: [
        {
          ...buildRole(101, 'Developer_101'),
          base_role_id: 3,
          projects: [{ ref: 'ref_1', name: 'Project 1' }],
        },
      ],
    }
    const noAccessId = 5
    const developerId = 3

    it('matches a project-scoped Developer by its base role', () => {
      const projectDeveloper = { role_ids: [101] }
      expect(matchesOrgRole(projectDeveloper, [developerId], orgRoles)).toBe(true)
      expect(matchesOrgRole(projectDeveloper, [noAccessId], orgRoles)).toBe(false)
    })

    it('matches a member with no role ids to the No-access filter only', () => {
      expect(matchesOrgRole(noRole, [noAccessId], orgRoles)).toBe(true)
      expect(matchesOrgRole(noRole, [developerId], orgRoles)).toBe(false)
    })
  })
})
