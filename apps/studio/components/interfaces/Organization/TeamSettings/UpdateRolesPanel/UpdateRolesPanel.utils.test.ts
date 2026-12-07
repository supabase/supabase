import { describe, expect, test } from 'vitest'

import {
  deriveChanges,
  deriveChangesWithNoAccess,
  deriveRoleChangeActions,
  formatMemberRoleToProjectRoleConfiguration,
  getEmptyConfigurationNoAccessRoleId,
  hasRoleConfigurationChanges,
  withNoAccessIfEmpty,
} from './UpdateRolesPanel.utils'
import type { OrganizationRolesResponse } from '@/data/organization-members/organization-roles-query'
import type { OrganizationMember } from '@/data/organizations/organization-members-query'

// [Joshen] This is specifically testing the project scope changes
describe('UpdateRolesPanel.utils.ts:deriveRoleChangeActions', () => {
  test('Should update from org scope to project scope correctly', () => {
    const existingRoles = [
      {
        id: 3,
        name: 'Developer',
        description: null,
        projects: [],
        base_role_id: 6,
      },
    ]
    const changesToRoles = {
      removed: [],
      added: [
        { ref: 'ref_1', roleId: 3 },
        { ref: 'ref_2', roleId: 3 },
        { ref: 'ref_3', roleId: 3 },
      ],
      updated: [],
    }

    const { toAssign, toRemove, toUpdate } = deriveRoleChangeActions(existingRoles, changesToRoles)
    expect(toRemove).toStrictEqual([3])
    expect(toAssign).toStrictEqual([{ roleId: 3, refs: ['ref_1', 'ref_2', 'ref_3'] }])
    expect(toUpdate).toStrictEqual([])
  })
  test('Should update role for a single project (Project 1, Developer to Admin)', () => {
    const existingRoles = [
      {
        id: 29,
        name: 'Developer_qggwcbikivagivlidfhw',
        description: '',
        projects: [{ ref: 'ref_1', name: 'Project 1' }],
        base_role_id: 3,
      },
    ]
    const changesToRoles = {
      removed: [],
      added: [],
      updated: [
        {
          ref: 'ref_1',
          originalRole: 29,
          originalBaseRole: 3,
          updatedRole: 1,
        },
      ],
    }

    const { toAssign, toRemove, toUpdate } = deriveRoleChangeActions(existingRoles, changesToRoles)
    expect(toRemove).toStrictEqual([29])
    expect(toAssign).toStrictEqual([{ roleId: 1, refs: ['ref_1'] }])
    expect(toUpdate).toStrictEqual([])
  })
  test('Should remove role if role changes completely involve either removing role or updating role to another', () => {
    // Developer of projects 1, 2, 3
    // Remove developer role for projects 1, 2
    // Update developer to admin for project 3
    const existingRoles = [
      {
        id: 29,
        name: 'Developer_qggwcbikivagivlidfhw',
        description: '',
        base_role_id: 3,
        projects: [
          { ref: 'ref_1', name: 'Project 1' },
          { ref: 'ref_2', name: 'Project 2' },
          { ref: 'ref_3', name: 'Project 3' },
        ],
      },
    ]
    const changesToRoles = {
      removed: [
        {
          ref: 'ref_1',
          roleId: 29,
          baseRoleId: 3,
        },
        {
          ref: 'ref_2',
          roleId: 29,
          baseRoleId: 3,
        },
      ],
      added: [],
      updated: [
        {
          ref: 'ref_3',
          originalRole: 29,
          originalBaseRole: 3,
          updatedRole: 1,
        },
      ],
    }

    const { toAssign, toRemove, toUpdate } = deriveRoleChangeActions(existingRoles, changesToRoles)
    expect(toRemove).toStrictEqual([29])
    expect(toAssign).toStrictEqual([{ roleId: 1, refs: ['ref_3'] }])
    expect(toUpdate).toStrictEqual([])
  })
  test('Should not remove role if role changes partially involve either removing role or updating role to another', () => {
    const existingRoles = [
      {
        id: 29,
        name: 'Developer_qggwcbikivagivlidfhw',
        description: '',
        base_role_id: 3,
        projects: [
          { ref: 'ref_1', name: 'Project 1' },
          { ref: 'ref_2', name: 'Project 2' },
          { ref: 'ref_3', name: 'Project 3' },
        ],
      },
    ]
    const changesToRoles = {
      removed: [
        {
          ref: 'ref_1',
          roleId: 29,
          baseRoleId: 3,
        },
      ],
      added: [],
      updated: [
        {
          ref: 'ref_3',
          originalRole: 29,
          originalBaseRole: 3,
          updatedRole: 1,
        },
      ],
    }

    const { toRemove, toUpdate } = deriveRoleChangeActions(existingRoles, changesToRoles)
    expect(toRemove).toStrictEqual([])
    expect(toUpdate).toStrictEqual([{ roleId: 29, refs: ['ref_2'] }])
  })
  test('Should update role if newly added role(s) has the same base_role_id, and if removed role has same base_role_id', () => {
    const existingRoles = [
      {
        id: 29,
        name: 'Developer_qggwcbikivagivlidfhw',
        description: '',
        base_role_id: 3,
        projects: [
          { ref: 'ref_1', name: 'Project 1' },
          { ref: 'ref_2', name: 'Project 2' },
          { ref: 'ref_3', name: 'Project 3' },
        ],
      },
    ]
    const changesToRoles = {
      removed: [
        {
          ref: 'ref_1',
          roleId: 29,
          baseRoleId: 3,
        },
      ],
      added: [
        { ref: 'ref_4', roleId: 3 },
        { ref: 'ref_5', roleId: 3 },
      ],
      updated: [],
    }

    const { toAssign, toRemove, toUpdate } = deriveRoleChangeActions(existingRoles, changesToRoles)
    expect(toUpdate).toStrictEqual([{ roleId: 29, refs: ['ref_2', 'ref_3', 'ref_4', 'ref_5'] }])
    expect(toAssign).toStrictEqual([])
    expect(toRemove).toStrictEqual([])
  })
  test('Should assign new role if newly added role(s) has no base_role_id as any existing role', () => {
    const existingRoles = [
      {
        id: 29,
        name: 'Developer_qggwcbikivagivlidfhw',
        description: '',
        base_role_id: 3,
        projects: [
          { ref: 'ref_1', name: 'Project 1' },
          { ref: 'ref_2', name: 'Project 2' },
          { ref: 'ref_3', name: 'Project 3' },
        ],
      },
    ]
    const changesToRoles = {
      removed: [],
      added: [
        { ref: 'ref_4', roleId: 1 },
        { ref: 'ref_5', roleId: 1 },
      ],
      updated: [],
    }

    const { toAssign, toRemove, toUpdate } = deriveRoleChangeActions(existingRoles, changesToRoles)
    expect(toAssign).toStrictEqual([{ roleId: 1, refs: ['ref_4', 'ref_5'] }])
    expect(toUpdate).toStrictEqual([])
    expect(toRemove).toStrictEqual([])
  })
  test('Should assign project read only role from org developer role correctly', () => {
    const existingRoles = [
      {
        id: 3,
        name: 'Developer',
        description: null,
        base_role_id: 6,
        projects: [],
      },
    ]
    const changesToRoles = {
      removed: [{ ref: undefined, roleId: 3 }],
      added: [{ ref: 'ref_1', roleId: 6 }],
      updated: [],
    }

    const { toAssign, toRemove, toUpdate } = deriveRoleChangeActions(existingRoles, changesToRoles)
    expect(toAssign).toStrictEqual([{ roleId: 6, refs: ['ref_1'] }])
    expect(toUpdate).toStrictEqual([])
    expect(toRemove).toStrictEqual([3])
  })
  test('Myriad of updates to stress test function logic (I)', () => {
    // Given 6 projects 1, 2, 3, 4, 5, 6
    // Existing has developer role for 1, 2, 3, admin role for 4, owner role for 5
    const existingRoles = [
      {
        id: 30,
        name: 'Developer_qggwcbikivagivlidfhw',
        description: '',
        base_role_id: 3, // Developer
        projects: [
          { ref: 'ref_1', name: 'Project 1' },
          { ref: 'ref_2', name: 'Project 2' },
          { ref: 'ref_3', name: 'Project 3' },
        ],
      },
      {
        id: 31,
        name: 'Administrator_qggwcbikivagivlidfhw',
        description: '',
        base_role_id: 1, // Admin,
        projects: [{ ref: 'ref_4', name: 'Project 4' }],
      },
      {
        id: 32,
        name: 'Owner_qggwcbikivagivlidfhw',
        description: '',
        base_role_id: 5, // Owner,
        projects: [{ ref: 'ref_5', name: 'Project 5' }],
      },
    ]

    // Removing developer for 1
    // Updating developer -> admin for 2
    // Updating developer -> owner for 3
    // Updating administrator -> owner for 4
    // Adding administrator for 6
    const changesToRoles = {
      removed: [
        {
          ref: 'ref_1',
          roleId: 30,
          baseRoleId: 3,
        },
      ],
      added: [{ ref: 'ref_6', roleId: 1 }],
      updated: [
        {
          ref: 'ref_2',
          originalRole: 30,
          originalBaseRole: 3,
          updatedRole: 1,
        },
        {
          ref: 'ref_3',
          originalRole: 30,
          originalBaseRole: 3,
          updatedRole: 5,
        },
        {
          ref: 'ref_4',
          originalRole: 31,
          originalBaseRole: 1,
          updatedRole: 5,
        },
      ],
    }

    const { toAssign, toRemove, toUpdate } = deriveRoleChangeActions(existingRoles, changesToRoles)
    expect(toAssign).toStrictEqual([])
    expect(toUpdate).toStrictEqual([
      { roleId: 31, refs: ['ref_2', 'ref_6'] },
      { roleId: 32, refs: ['ref_3', 'ref_4', 'ref_5'] },
    ])
    expect(toRemove).toStrictEqual([30])
  })
  test('Myriad of updates to stress test function logic (II)', () => {
    // Given 5 projects 1, 2, 3, 4, 5
    // Existing has developer role for 1, admin role for 2
    const existingRoles = [
      {
        id: 30,
        name: 'Developer_qggwcbikivagivlidfhw',
        description: '',
        base_role_id: 3, // Developer
        projects: [{ ref: 'ref_1', name: 'Project 1' }],
      },
      {
        id: 31,
        name: 'Administrator_qggwcbikivagivlidfhw',
        description: '',
        base_role_id: 1, // Admin,
        projects: [{ ref: 'ref_2', name: 'Project 2' }],
      },
    ]

    // Adding developer for 4
    // Updating developer -> admin for 1
    // Updating admin -> developer for 2
    // Adding owner for 5
    const changesToRoles = {
      removed: [],
      added: [
        { ref: 'ref_4', roleId: 3 },
        { ref: 'ref_5', roleId: 5 },
      ],
      updated: [
        {
          ref: 'ref_1',
          originalRole: 30,
          originalBaseRole: 3,
          updatedRole: 1,
        },
        {
          ref: 'ref_2',
          originalRole: 31,
          originalBaseRole: 1,
          updatedRole: 3,
        },
      ],
    }

    const { toAssign, toRemove, toUpdate } = deriveRoleChangeActions(existingRoles, changesToRoles)
    expect(toAssign).toStrictEqual([{ roleId: 5, refs: ['ref_5'] }])
    expect(toUpdate).toStrictEqual([
      { roleId: 30, refs: ['ref_2', 'ref_4'] },
      { roleId: 31, refs: ['ref_1'] },
    ])
    expect(toRemove).toStrictEqual([])
  })
  test('Myriad of updates to stress test function logic (III)', () => {
    // Given 10 projects 1, 2, 3, 4, 5, 6, 7, 8, 9, 10
    // Existing has developer role for 1, 2, 3, admin role for 4, 5, 6, owner for 7
    const existingRoles = [
      {
        id: 30,
        name: 'Developer_qggwcbikivagivlidfhw',
        description: '',
        base_role_id: 3, // Developer
        projects: [
          { ref: 'ref_1', name: 'Project 1' },
          { ref: 'ref_2', name: 'Project 2' },
          { ref: 'ref_3', name: 'Project 3' },
        ],
      },
      {
        id: 31,
        name: 'Administrator_qggwcbikivagivlidfhw',
        description: '',
        base_role_id: 1, // Admin,
        projects: [
          { ref: 'ref_4', name: 'Project 4' },
          { ref: 'ref_5', name: 'Project 5' },
          { ref: 'ref_6', name: 'Project 6' },
        ],
      },
      {
        id: 32,
        name: 'Owner_qggwcbikivagivlidfhw',
        description: '',
        base_role_id: 5, // Owner
        projects: [{ ref: 'ref_7', name: 'Project 7' }],
      },
    ]

    // Remove access from projects 2, 7
    // Update developer -> owner for project 3
    // Update admin -> owner for project 5
    // Add admin for project 8
    // Add developer for project 9 and 10
    const changesToRoles = {
      removed: [
        {
          ref: 'ref_2',
          roleId: 30,
          baseRoleId: 3,
        },
        {
          ref: 'ref_7',
          roleId: 32,
          baseRoleId: 5,
        },
      ],
      added: [
        { ref: 'ref_8', roleId: 1 },
        { ref: 'ref_9', roleId: 3 },
        { ref: 'ref_10', roleId: 3 },
      ],
      updated: [
        {
          ref: 'ref_3',
          originalRole: 30,
          originalBaseRole: 3,
          updatedRole: 5,
        },
        {
          ref: 'ref_5',
          originalRole: 31,
          originalBaseRole: 1,
          updatedRole: 5,
        },
      ],
    }

    const { toAssign, toRemove, toUpdate } = deriveRoleChangeActions(existingRoles, changesToRoles)
    expect(toAssign).toStrictEqual([])
    expect(toRemove).toStrictEqual([])
    expect(toUpdate).toStrictEqual([
      { roleId: 30, refs: ['ref_1', 'ref_10', 'ref_9'] },
      { roleId: 31, refs: ['ref_4', 'ref_6', 'ref_8'] },
      { roleId: 32, refs: ['ref_3', 'ref_5'] },
    ])
  })
})

describe('UpdateRolesPanel.utils.ts:hasRoleConfigurationChanges', () => {
  const original = [
    { ref: 'a', name: 'A', roleId: 10, baseRoleId: 3 },
    { ref: 'b', name: 'B', roleId: 11, baseRoleId: 3 },
  ]

  test('returns false for the same projects in a different order', () => {
    expect(hasRoleConfigurationChanges(original, [original[1], original[0]])).toBe(false)
  })

  test('ignores baseRoleId when the role is unchanged', () => {
    const reAdded = [original[0], { ref: 'b', name: 'B', roleId: 11 }]
    expect(hasRoleConfigurationChanges(original, reAdded)).toBe(false)
  })

  test('returns false when a project role is changed and then reverted to its base role', () => {
    const reverted = [original[0], { ref: 'b', name: 'B', roleId: 3 }]
    expect(hasRoleConfigurationChanges(original, reverted)).toBe(false)
    expect(hasRoleConfigurationChanges(reverted, original)).toBe(false)
    expect(deriveChanges(original, reverted)).toEqual({ removed: [], added: [], updated: [] })
  })

  test('returns true when a project role changes to another base role', () => {
    const changed = [original[0], { ref: 'b', name: 'B', roleId: 1 }]
    expect(hasRoleConfigurationChanges(original, changed)).toBe(true)
    expect(deriveChanges(original, changed).updated).toEqual([
      { ref: 'b', name: 'B', originalRole: 11, originalBaseRole: 3, updatedRole: 1 },
    ])
  })

  test('returns true when a project is added, removed or its role changes', () => {
    const roleChanged = [original[0], { ...original[1], roleId: 12 }]
    expect(hasRoleConfigurationChanges(original, [original[0]])).toBe(true)
    expect(
      hasRoleConfigurationChanges(original, [...original, { ref: 'c', name: 'C', roleId: 3 }])
    ).toBe(true)
    expect(hasRoleConfigurationChanges(original, roleChanged)).toBe(true)
  })
})

describe('UpdateRolesPanel.utils.ts:formatMemberRoleToProjectRoleConfiguration', () => {
  const buildRole = (id: number, name: string) => ({
    id,
    name,
    description: null,
    projects: [],
    base_role_id: id,
  })
  const allRoles: OrganizationRolesResponse = {
    org_scoped_roles: [buildRole(3, 'Developer'), buildRole(5, 'No-access')],
    project_scoped_roles: [],
  }
  const member = { role_ids: [] } as unknown as OrganizationMember

  test('returns an empty configuration for a member with no role ids', () => {
    const configuration = formatMemberRoleToProjectRoleConfiguration(member, allRoles)
    expect(configuration).toStrictEqual([])
    expect(hasRoleConfigurationChanges(configuration, [])).toBe(false)
  })

  test('moving a No-access member to project scope only assigns, without removing', () => {
    const original = formatMemberRoleToProjectRoleConfiguration(member, allRoles)
    const changes = deriveChanges(original, [{ ref: 'ref_1', name: 'Project 1', roleId: 3 }])
    expect(changes.removed).toStrictEqual([])
    const { toAssign, toRemove, toUpdate } = deriveRoleChangeActions([], changes)
    expect(toAssign).toStrictEqual([{ roleId: 3, refs: ['ref_1'] }])
    expect(toRemove).toStrictEqual([])
    expect(toUpdate).toStrictEqual([])
  })
})

describe('UpdateRolesPanel.utils.ts:emptied configuration', () => {
  const NO_ACCESS_ID = 5
  const buildOrgRole = (id: number, name: string) => ({
    id,
    name,
    description: null,
    projects: [],
    base_role_id: id,
  })
  const developerOnProjectOne = {
    id: 29,
    name: 'Developer_one',
    description: '',
    base_role_id: 3,
    projects: [{ ref: 'ref_1', name: 'Project 1' }],
  }
  const adminOnProjectTwo = {
    id: 30,
    name: 'Administrator_two',
    description: '',
    base_role_id: 2,
    projects: [{ ref: 'ref_2', name: 'Project 2' }],
  }
  const allRoles: OrganizationRolesResponse = {
    org_scoped_roles: [
      buildOrgRole(2, 'Administrator'),
      buildOrgRole(3, 'Developer'),
      buildOrgRole(NO_ACCESS_ID, 'No-access'),
    ],
    project_scoped_roles: [developerOnProjectOne, adminOnProjectTwo],
  }

  const deriveActionsForEmptiedConfiguration = (member: OrganizationMember) => {
    const original = formatMemberRoleToProjectRoleConfiguration(member, allRoles)
    const changes = deriveChanges(original, [])
    const existingRoles = member.role_ids.map((id) =>
      [...allRoles.org_scoped_roles, ...allRoles.project_scoped_roles].find((r) => r.id === id)!
    )
    return deriveRoleChangeActions(existingRoles, changes, NO_ACCESS_ID)
  }

  test('removes only the project role of a member with None and a single project role', () => {
    const member = { role_ids: [29] } as unknown as OrganizationMember
    expect(deriveActionsForEmptiedConfiguration(member)).toStrictEqual({
      toRemove: [29],
      toAssign: [],
      toUpdate: [],
    })
  })

  test('assigns No-access org-wide, without removals, for an org-scoped role', () => {
    const member = { role_ids: [3] } as unknown as OrganizationMember
    expect(deriveActionsForEmptiedConfiguration(member)).toStrictEqual({
      toRemove: [],
      toAssign: [{ roleId: NO_ACCESS_ID, refs: [] }],
      toUpdate: [],
    })
  })

  test('assigns No-access org-wide, without removals, for an org role plus a project role', () => {
    const member = { role_ids: [3, 30] } as unknown as OrganizationMember
    expect(deriveActionsForEmptiedConfiguration(member)).toStrictEqual({
      toRemove: [],
      toAssign: [{ roleId: NO_ACCESS_ID, refs: [] }],
      toUpdate: [],
    })
  })

  test('removes every role when the org has no No-access role', () => {
    const existingRoles = [{ ...developerOnProjectOne }, buildOrgRole(3, 'Developer')]
    const changes = deriveChanges(
      [
        { ref: undefined, name: undefined, roleId: 3 },
        { ref: 'ref_1', name: 'Project 1', roleId: 29, baseRoleId: 3 },
      ],
      []
    )
    const { toRemove, toAssign } = deriveRoleChangeActions(existingRoles, changes, undefined)
    expect(toRemove).toStrictEqual([3, 29])
    expect(toAssign).toStrictEqual([])
  })

  const configurationOf = (roleIds: number[]) =>
    formatMemberRoleToProjectRoleConfiguration(
      { role_ids: roleIds } as unknown as OrganizationMember,
      allRoles
    )

  test('shows an emptied org-scoped role as an update to No-access, not a removal', () => {
    expect(deriveChangesWithNoAccess(configurationOf([3]), [], NO_ACCESS_ID)).toStrictEqual({
      removed: [],
      added: [],
      updated: [
        {
          ref: undefined,
          name: undefined,
          originalRole: 3,
          originalBaseRole: undefined,
          updatedRole: NO_ACCESS_ID,
        },
      ],
    })
  })

  test('shows only the removal when the last project role of a member is removed', () => {
    expect(deriveChangesWithNoAccess(configurationOf([29]), [], NO_ACCESS_ID)).toStrictEqual({
      removed: [{ ref: 'ref_1', name: 'Project 1', roleId: 29, baseRoleId: 3 }],
      added: [],
      updated: [],
    })
  })

  test('lists No-access to org-wide role as one update', () => {
    expect(
      deriveChangesWithNoAccess(
        configurationOf([]),
        [{ ref: undefined, name: undefined, roleId: 3 }],
        NO_ACCESS_ID
      )
    ).toStrictEqual({
      removed: [],
      added: [],
      updated: [
        {
          ref: undefined,
          name: undefined,
          originalRole: NO_ACCESS_ID,
          originalBaseRole: undefined,
          updatedRole: 3,
        },
      ],
    })
  })

  test('shows only the added project roles for a No-access member', () => {
    const projectOne = { ref: 'ref_1', name: 'Project 1', roleId: 3 }
    expect(
      deriveChangesWithNoAccess(configurationOf([]), [projectOne], NO_ACCESS_ID)
    ).toStrictEqual({ removed: [], added: [projectOne], updated: [] })
  })

  test('treats picking No-access org-wide for a No-access member as no change', () => {
    const noAccessOrgWide = [{ ref: undefined, name: undefined, roleId: NO_ACCESS_ID }]
    expect(hasRoleConfigurationChanges(configurationOf([]), noAccessOrgWide, NO_ACCESS_ID)).toBe(
      false
    )
    expect(hasRoleConfigurationChanges(configurationOf([]), noAccessOrgWide)).toBe(true)
    expect(
      hasRoleConfigurationChanges(
        configurationOf([]),
        [{ ref: 'ref_1', name: 'Project 1', roleId: 3 }],
        NO_ACCESS_ID
      )
    ).toBe(true)
  })

  test('keeps an empty configuration when the org has no No-access role or the member is an invite', () => {
    expect(withNoAccessIfEmpty([], undefined)).toStrictEqual([])
    const orgWithoutNoAccess = {
      ...allRoles,
      org_scoped_roles: allRoles.org_scoped_roles.filter((r) => r.name !== 'No-access'),
    }
    expect(getEmptyConfigurationNoAccessRoleId({ invited_id: undefined }, orgWithoutNoAccess)).toBe(
      undefined
    )
    expect(getEmptyConfigurationNoAccessRoleId({ invited_id: 1 }, allRoles)).toBe(undefined)
    expect(getEmptyConfigurationNoAccessRoleId({ invited_id: undefined }, allRoles)).toBe(
      NO_ACCESS_ID
    )
  })
})
