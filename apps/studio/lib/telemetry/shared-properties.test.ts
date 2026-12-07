import { describe, expect, it } from 'vitest'

import {
  getStudioSharedTelemetryProperties,
  getTelemetryFeatureArea,
  getTelemetryResourceType,
  getTelemetrySource,
} from './shared-properties'

describe('getTelemetryFeatureArea', () => {
  it.each([
    { pathname: '/project/[ref]/editor/[id]', expected: 'Table Editor' },
    { pathname: '/dashboard/project/abc/editor?schema=public#top', expected: 'Table Editor' },
    { pathname: '/project/[ref]/sql/[id]', expected: 'SQL Editor' },
    { pathname: '/project/[ref]/explorer/query/[id]', expected: 'SQL Editor' },
    { pathname: '/project/[ref]/auth/users', expected: 'Auth' },
    { pathname: '/project/[ref]/storage/files/buckets/[bucketId]', expected: 'Storage' },
    { pathname: '/project/[ref]/functions/[functionSlug]/code', expected: 'Edge Functions' },
    { pathname: '/project/[ref]/database/tables/[id]', expected: 'Database' },
    { pathname: '/project/[ref]/database/settings', expected: 'Database' },
    { pathname: '/project/[ref]/settings/general', expected: 'Settings' },
    { pathname: '/project/[ref]/settings/api-keys', expected: 'Settings' },
    { pathname: '/project/[ref]/settings/billing/usage', expected: 'Billing' },
    { pathname: '/org/[slug]/billing', expected: 'Billing' },
    { pathname: '/org/[slug]/usage', expected: 'Billing' },
    { pathname: '/org/[slug]/general', expected: 'Settings' },
    { pathname: '/org/[slug]/team', expected: 'Settings' },
    { pathname: '/org/[slug]/integrations', expected: 'Settings' },
    { pathname: '/account/tokens/scoped', expected: 'Settings' },
    { pathname: '/project/[ref]', expected: 'other' },
    { pathname: '/project/[ref]/logs/explorer', expected: 'other' },
    { pathname: '/project/[ref]/observability/database', expected: 'other' },
    { pathname: '/project/_/editor', expected: 'other' },
    { pathname: '/org/_', expected: 'other' },
    { pathname: '/org/[slug]', expected: 'other' },
    { pathname: '/new/[slug]', expected: 'other' },
    { pathname: undefined, expected: 'other' },
  ])('maps $pathname to $expected', ({ pathname, expected }) => {
    expect(getTelemetryFeatureArea(pathname)).toBe(expected)
  })
})

describe('getTelemetryResourceType', () => {
  it.each([
    // Action takes priority over route (including policy/key precedence over storage/bucket).
    {
      action: 'storage_public_bucket_select_policy_removed' as const,
      pathname: '/project/[ref]/storage/files/buckets/[bucketId]',
      expected: 'policy',
    },
    {
      action: 'storage_url_signing_key_created' as const,
      pathname: '/project/[ref]/storage/signing-keys',
      expected: 'key',
    },
    {
      action: 'table_created' as const,
      pathname: '/project/[ref]/sql/[id]',
      expected: 'table',
    },
    {
      action: 'api_key_created' as const,
      pathname: '/project/[ref]/settings/api-keys',
      expected: 'key',
    },
    {
      action: 'project_lifecycle_action_submitted' as const,
      pathname: '/project/[ref]/settings/general',
      expected: 'project',
    },
    {
      action: 'home_project_credential_copied' as const,
      pathname: '/project/[ref]',
      expected: 'project',
    },
    {
      action: 'edge_function_deploy_button_clicked' as const,
      pathname: '/project/[ref]/sql/[id]',
      expected: 'function',
    },
    {
      action: 'auth_users_search_submitted' as const,
      pathname: '/project/[ref]/auth/users',
      expected: 'user',
    },
    // Route fallback when action is generic.
    {
      action: 'help_button_clicked' as const,
      pathname: '/project/[ref]/editor/[id]',
      expected: 'table',
    },
    {
      action: 'help_button_clicked' as const,
      pathname: '/project/[ref]/database/functions',
      expected: 'function',
    },
    {
      action: 'help_button_clicked' as const,
      pathname: '/project/[ref]/storage/files/policies',
      expected: 'policy',
    },
    {
      action: 'help_button_clicked' as const,
      pathname: '/project/[ref]/storage/files/buckets/[bucketId]',
      expected: 'bucket',
    },
    {
      action: 'help_button_clicked' as const,
      pathname: '/account/tokens/scoped',
      expected: 'key',
    },
    {
      action: 'help_button_clicked' as const,
      pathname: '/project/[ref]/auth/users',
      expected: 'user',
    },
    {
      action: 'help_button_clicked' as const,
      pathname: '/project/[ref]',
      expected: 'project',
    },
    {
      action: 'help_button_clicked' as const,
      pathname: '/project/[ref]/sql/[id]',
      expected: 'other',
    },
  ])('resolves $action on $pathname to $expected', ({ action, pathname, expected }) => {
    expect(getTelemetryResourceType(action, pathname)).toBe(expected)
  })
})

describe('getTelemetrySource', () => {
  it('infers source from action names and property hints with an other fallback', () => {
    expect(getTelemetrySource('command_menu_opened')).toBe('cmd_k')
    expect(getTelemetrySource('assistant_prompt_submitted')).toBe('assistant')
    expect(getTelemetrySource('sidebar_opened')).toBe('sidebar')
    expect(getTelemetrySource('sql_editor_snippet_search_submitted')).toBe('sidebar')
    expect(getTelemetrySource('table_editor_schema_selector_updated')).toBe('sidebar')
    expect(getTelemetrySource('studio_docs_link_clicked')).toBe('link')
    expect(
      getTelemetrySource('table_editor_new_item_clicked', {
        itemType: 'table',
        trigger: 'sidebar',
      })
    ).toBe('sidebar')
    expect(
      getTelemetrySource('table_editor_new_item_clicked', {
        itemType: 'schema',
      })
    ).toBe('sidebar')
    expect(
      getTelemetrySource('table_editor_new_item_clicked', {
        itemType: 'table',
        trigger: 'new_tab',
      })
    ).toBe('other')
    expect(
      getTelemetrySource('edge_function_deploy_button_clicked', {
        origin: 'functions_ai_assistant',
      })
    ).toBe('assistant')
    expect(getTelemetrySource('help_button_clicked')).toBe('other')
  })
})

describe('getStudioSharedTelemetryProperties', () => {
  it('always derives feature_area from the route while letting overrides refine resource_type and source', () => {
    expect(
      getStudioSharedTelemetryProperties({
        pathname: '/project/[ref]/storage/files/buckets/[bucketId]',
        action: 'help_button_clicked',
        overrides: { resource_type: 'key', source: 'cmd_k' },
      })
    ).toEqual({
      feature_area: 'Storage',
      resource_type: 'key',
      source: 'cmd_k',
    })
  })
})
