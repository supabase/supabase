import { describe, expect, test } from 'vitest'

import {
  formatPermissionName,
  getDiffBetweenScopes,
  getAuthorizeActionState,
  getFailedProjects,
  getInitialProjectRefs,
  getInitialProjectSelection,
  getPreflightRoleError,
  getPreselectedProjectRefs,
  groupScopesByLevel,
} from './OAuthAppsAuthorizeScreen.utils'
import { OrgProject } from '@/data/projects/org-projects-infinite-query'

describe('OAuthAppsAuthorizeScreen', () => {
  describe('getDiffBetweenScopes', () => {
    test('returns the proper differences between two set of scopes', () => {
      expect(
        getDiffBetweenScopes({
          scopes: [
            // Upgraded to read-write
            'analytics:read',
            'analytics:write',
            // Changed to write only
            'analytics_config:write',
            // Changed to read only
            'auth:read',
            // Unchanged read-write
            'database:read',
            'database:write',
            // Unchanged write
            'domains:write',
            // Unchanged read
            'edge_functions:read',
          ],
          previousScopes: [
            'analytics:read',
            'analytics_config:read',
            'auth:write',
            'database:read',
            'database:write',
            'domains:write',
            'edge_functions:read',
            // Removed
            'secrets:read',
          ],
        })
      ).toEqual({
        unchanged: {
          'read-write': ['database'],
          write: ['domains'],
          read: ['edge_functions'],
        },
        changed: {
          'read-write': [{ permission: 'analytics', previousLevel: 'read' }],
          write: [{ permission: 'analytics_config', previousLevel: 'read' }],
          read: [{ permission: 'auth', previousLevel: 'write' }],
          removed: [{ permission: 'secrets', previousLevel: 'read' }],
        },
      })
    })
  })
  describe('groupScopesByLevel', () => {
    test('groups scopes by level', () => {
      expect(
        groupScopesByLevel([
          'projects:read',
          'organizations:read',
          'projects:write',
          'analytics_config:write',
        ])
      ).toEqual({
        ['read-write']: ['projects'],
        write: ['analytics_config'],
        read: ['organizations'],
      })
    })
    test('excludes empty groups', () => {
      expect(groupScopesByLevel(['projects:read', 'organizations:read', 'projects:write'])).toEqual(
        {
          'read-write': ['projects'],
          write: [],
          read: ['organizations'],
        }
      )
    })
  })
  describe('formatPermissionName', () => {
    test('formats single word permissions', () => {
      expect(formatPermissionName('projects')).toEqual('Projects')
    })
    test('formats multiple words permissions', () => {
      expect(formatPermissionName('project_settings')).toEqual('Project Settings')
    })
  })

  const createMockOrganizationProject = (project?: Partial<OrgProject>): OrgProject => ({
    cloud_provider: '',
    databases: [],
    inserted_at: '',
    integration_source: null,
    is_branch: false,
    name: '',
    ref: '',
    region: '',
    status: 'ACTIVE_HEALTHY',
    ...project,
  })

  describe('getPreselectedProjectRefs', () => {
    const live = ['alpha', 'bravo', 'charlie', 'delta'].map((ref) =>
      createMockOrganizationProject({ ref })
    )
    test('preselects the project_ref query param when it resolves against live projects', () => {
      expect(getPreselectedProjectRefs({ projectRefs: ['alpha'], liveProjects: live })).toEqual([
        'alpha',
      ])
    })

    test('drops a project_ref that does not resolve against live projects', () => {
      expect(getPreselectedProjectRefs({ projectRefs: ['ghost'], liveProjects: live })).toEqual([])
    })

    test('returns nothing when there is neither a grant nor a project_ref', () => {
      expect(
        getPreselectedProjectRefs({
          projectRefs: [],
          liveProjects: live,
        })
      ).toEqual([])
    })

    test('filters stale refs out of the existing grant', () => {
      expect(
        getPreselectedProjectRefs({
          projectRefs: ['alpha', 'ghost'],
          liveProjects: live,
        })
      ).toEqual(['alpha'])
    })

    test('does not cap the number of preselected refs', () => {
      const manyProjects = Array.from({ length: 15 }, (_, index) =>
        createMockOrganizationProject({ ref: `ref-${index}` })
      )
      const manyRefs = manyProjects.map((entry) => entry.ref)

      expect(
        getPreselectedProjectRefs({
          projectRefs: manyRefs,
          liveProjects: manyProjects,
        })
      ).toEqual(manyRefs)
    })

    test('returns nothing when there are no live projects', () => {
      expect(
        getPreselectedProjectRefs({
          projectRefs: ['alpha'],
          liveProjects: [],
        })
      ).toEqual([])
    })
  })

  describe('getInitialProjectRefs', () => {
    const base = {
      isProjectScopingModeEnabled: true,
      approvedProjectRefs: undefined,
      existingGrantProjectRefs: undefined,
      projectRef: undefined,
    }

    test('returns nothing when project scoping is off', () => {
      expect(
        getInitialProjectRefs({ ...base, isProjectScopingModeEnabled: false, projectRef: 'alpha' })
      ).toEqual([])
    })

    test('approved refs take precedence over the grant and the project_ref param', () => {
      expect(
        getInitialProjectRefs({
          ...base,
          approvedProjectRefs: ['bravo', 'bravo'],
          existingGrantProjectRefs: ['alpha'],
          projectRef: 'charlie',
        })
      ).toEqual(['bravo'])
    })

    test('merges the existing grant with the project_ref param without duplicates', () => {
      expect(
        getInitialProjectRefs({
          ...base,
          existingGrantProjectRefs: ['alpha', 'bravo'],
          projectRef: 'bravo',
        })
      ).toEqual(['alpha', 'bravo'])
    })
  })

  describe('getInitialProjectSelection', () => {
    const live = ['alpha', 'bravo'].map((ref) => createMockOrganizationProject({ ref }))
    const base = {
      existingGrant: null,
      approvedOrganizationSlug: undefined,
      approvedProjectRefs: undefined,
      projectRef: undefined,
      databaseAccess: undefined,
      isProjectScopingModeEnabled: true,
      hasInitialRefs: false,
      initialProjects: undefined,
      maxSelected: 10,
    }

    test('is pending while initial refs are still being resolved', () => {
      expect(
        getInitialProjectSelection({
          ...base,
          existingGrant: { project_refs: ['alpha'] },
          hasInitialRefs: true,
        })
      ).toEqual({ type: 'pending' })
    })

    test('selects all projects for an all-projects grant without database access', () => {
      expect(
        getInitialProjectSelection({ ...base, existingGrant: { project_refs: null } })
      ).toEqual({ type: 'all-projects' })
    })

    test('does not select all projects for an all-projects grant when database access is requested', () => {
      expect(
        getInitialProjectSelection({
          ...base,
          existingGrant: { project_refs: null },
          databaseAccess: 'read',
        })
      ).toEqual({ type: 'projects', refs: [] })
    })

    test('selects all projects when returning to an approved org with no approved refs', () => {
      expect(getInitialProjectSelection({ ...base, approvedOrganizationSlug: 'org' })).toEqual({
        type: 'all-projects',
      })
      expect(getInitialProjectSelection({ ...base, approvedProjectRefs: [] })).toEqual({
        type: 'all-projects',
      })
    })

    test('approved refs take precedence over the grant refs and project_ref param', () => {
      expect(
        getInitialProjectSelection({
          ...base,
          existingGrant: { project_refs: ['alpha'] },
          approvedProjectRefs: ['bravo'],
          projectRef: 'alpha',
          hasInitialRefs: true,
          initialProjects: live,
        })
      ).toEqual({ type: 'projects', refs: ['bravo'] })
    })

    test('caps the preselection at maxSelected', () => {
      expect(
        getInitialProjectSelection({
          ...base,
          existingGrant: { project_refs: ['alpha', 'bravo'] },
          hasInitialRefs: true,
          initialProjects: live,
          maxSelected: 1,
        })
      ).toEqual({ type: 'projects', refs: ['alpha'] })
    })
  })

  describe('getPreflightRoleError', () => {
    const projectsError = {
      error_code: 'role_validation_failed',
      validation: { scope_target: 'projects', failures: [] },
    }
    const allProjectsError = {
      error_code: 'role_validation_failed',
      validation: { scope_target: 'all_projects' },
    }

    test('ignores errors that are not role validation errors', () => {
      expect(
        getPreflightRoleError({ preflightError: new Error('boom'), usesSelectedProjects: false })
      ).toBeNull()
    })

    test('ignores per-project failures when specific projects are selected', () => {
      expect(
        getPreflightRoleError({ preflightError: projectsError, usesSelectedProjects: true })
      ).toBeNull()
    })

    test('keeps per-project failures when all projects are granted', () => {
      expect(
        getPreflightRoleError({ preflightError: projectsError, usesSelectedProjects: false })
      ).toBe(projectsError)
    })

    test('keeps all-projects failures even when specific projects are selected', () => {
      expect(
        getPreflightRoleError({ preflightError: allProjectsError, usesSelectedProjects: true })
      ).toBe(allProjectsError)
    })
  })

  describe('getAuthorizeActionState', () => {
    const base = {
      appName: 'Acme',
      allowPartialGrants: false,
      roleFailureScopeTarget: undefined,
      flaggedRefCount: 0,
      usesSelectedProjects: true,
      hasNoSelection: false,
      hasPreflightRoleError: false,
      hasApprovedPartialGrant: false,
      isBlockedOnProjects: false,
      hasBlockedProjects: false,
      isCheckingReadiness: false,
      hasReadinessError: false,
      isSubmitting: false,
    } as const

    test('allows authorizing when nothing is blocking', () => {
      expect(getAuthorizeActionState(base)).toMatchObject({
        cannotSubmit: false,
        shouldDeselectFlagged: false,
        primaryActionLabel: 'Authorize Acme',
        primaryActionVariant: 'primary',
      })
    })

    test('turns the action into a deselect when the role cannot cover some selected projects', () => {
      expect(
        getAuthorizeActionState({
          ...base,
          roleFailureScopeTarget: 'projects',
          flaggedRefCount: 2,
        })
      ).toMatchObject({
        shouldDeselectFlagged: true,
        primaryActionLabel: 'Deselect 2 projects',
        primaryActionVariant: 'default',
      })
    })

    test('uses the singular label for one flagged project', () => {
      expect(
        getAuthorizeActionState({
          ...base,
          roleFailureScopeTarget: 'projects',
          flaggedRefCount: 1,
        }).primaryActionLabel
      ).toBe('Deselect 1 project')
    })

    test('requires acknowledging a partial grant before submitting', () => {
      const state = {
        ...base,
        allowPartialGrants: true,
        roleFailureScopeTarget: 'projects',
        flaggedRefCount: 1,
      } as const

      expect(getAuthorizeActionState(state)).toMatchObject({
        shouldDeselectFlagged: false,
        cannotSubmit: true,
      })
      expect(
        getAuthorizeActionState({ ...state, hasApprovedPartialGrant: true }).cannotSubmit
      ).toBe(false)
    })

    test('cannot grant org-wide access without the required role, unless partial grants are allowed', () => {
      const state = {
        ...base,
        usesSelectedProjects: false,
        roleFailureScopeTarget: 'all_projects',
      } as const

      expect(getAuthorizeActionState(state)).toMatchObject({
        cannotGrantRequestedAccess: true,
        cannotSubmit: true,
      })
      expect(
        getAuthorizeActionState({ ...state, allowPartialGrants: true }).cannotGrantRequestedAccess
      ).toBe(false)
    })

    test('a preflight role error blocks access until a partial grant is approved', () => {
      const state = { ...base, hasPreflightRoleError: true } as const

      expect(getAuthorizeActionState(state).cannotGrantRequestedAccess).toBe(true)
      expect(
        getAuthorizeActionState({ ...state, hasApprovedPartialGrant: true })
          .cannotGrantRequestedAccess
      ).toBe(false)
    })

    test.each([
      ['no project is selected', { hasNoSelection: true }],
      ['there are no projects in the org', { isBlockedOnProjects: true }],
      ['a project has readiness issues', { hasBlockedProjects: true }],
      ['readiness is still being checked', { isCheckingReadiness: true }],
      ['the readiness check failed', { hasReadinessError: true }],
    ])('cannot submit when %s', (_, overrides) => {
      expect(getAuthorizeActionState({ ...base, ...overrides }).cannotSubmit).toBe(true)
    })

    test('uses the default variant while submitting', () => {
      expect(getAuthorizeActionState({ ...base, isSubmitting: true }).primaryActionVariant).toBe(
        'default'
      )
    })
  })

  describe('getFailedProjects', () => {
    test('returns the failures of a projects-level failure', () => {
      const failure = {
        ref: 'alpha',
        role: { name: 'read-only' as const },
        failed_scopes: ['database:write' as const],
      }

      expect(getFailedProjects({ scope_target: 'projects', failures: [failure] })).toEqual([
        failure,
      ])
    })

    test('is empty for an organization-level failure', () => {
      expect(
        getFailedProjects({ scope_target: 'organization', role: { name: 'read-only' } })
      ).toEqual([])
    })

    test('is empty when there is no failure', () => {
      expect(getFailedProjects(null)).toEqual([])
      expect(getFailedProjects(undefined)).toEqual([])
    })
  })
})
