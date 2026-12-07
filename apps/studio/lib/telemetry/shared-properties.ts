import type {
  TelemetryEvent,
  TelemetryFeatureArea,
  TelemetryResourceType,
  TelemetrySharedProperties,
  TelemetrySource,
} from 'common/telemetry-constants'

export type TelemetrySharedPropertyOverrides = Partial<
  Pick<TelemetrySharedProperties, 'resource_type' | 'source'>
>

const STUDIO_BASE_PATH = '/dashboard'

const ORG_SETTINGS_SECTIONS = new Set([
  'general',
  'team',
  'security',
  'sso',
  'apps',
  'private-apps',
  'integrations',
  'webhooks',
  'audit',
  'audit-log-drains',
  'documents',
])

const POLICY_ACTION_PATTERN = /(?:^|_)polic(?:y|ies)(?:_|$)/
const BUCKET_ACTION_PATTERN = /(?:^|_)buckets?(?:_|$)/
const FUNCTION_ACTION_PATTERN = /(?:^|_)functions?(?:_|$)/
const TABLE_ACTION_PATTERN = /(?:^|_)tables?(?:_|$)/

const SIDEBAR_ACTIONS: ReadonlySet<TelemetryEvent['action']> = new Set([
  'sql_editor_back_explorer_clicked',
  'explorer_temp_access_sql_editor_clicked',
  'sql_editor_snippet_search_submitted',
  'sql_editor_snippet_sort_updated',
  'sql_editor_new_item_clicked',
  'sql_editor_snippet_action_clicked',
  'sql_editor_snippet_share_submitted',
  'table_editor_schema_selector_updated',
  'table_editor_table_search_submitted',
  'table_editor_entity_filter_updated',
  'table_editor_entity_action_clicked',
])

function normalizeRouteSegments(pathname?: string): string[] {
  if (!pathname) return []

  const withoutQueryOrHash = pathname.split(/[?#]/)[0] ?? ''
  const strippedBase =
    withoutQueryOrHash === STUDIO_BASE_PATH || withoutQueryOrHash.startsWith(`${STUDIO_BASE_PATH}/`)
      ? withoutQueryOrHash.slice(STUDIO_BASE_PATH.length)
      : withoutQueryOrHash

  return strippedBase.split('/').filter(Boolean)
}

function readStringProperty(properties: unknown, key: string): string | undefined {
  if (!properties || typeof properties !== 'object') return undefined
  const value: unknown = Reflect.get(properties, key)
  return typeof value === 'string' ? value : undefined
}

export function getTelemetryFeatureArea(pathname?: string): TelemetryFeatureArea {
  const segments = normalizeRouteSegments(pathname)
  if (segments.length === 0) return 'other'

  const [root, scope, section, subSection] = segments

  if (root === 'project' && scope && scope !== '_') {
    switch (section) {
      case 'editor':
        return 'Table Editor'
      case 'sql':
      case 'explorer':
        return 'SQL Editor'
      case 'auth':
        return 'Auth'
      case 'storage':
        return 'Storage'
      case 'functions':
        return 'Edge Functions'
      case 'database':
        return 'Database'
      case 'settings':
        return subSection === 'billing' ? 'Billing' : 'Settings'
      default:
        return 'other'
    }
  }

  if (root === 'org' && scope && scope !== '_') {
    if (section === 'billing' || section === 'usage') return 'Billing'
    if (section && ORG_SETTINGS_SECTIONS.has(section)) return 'Settings'
    return 'other'
  }

  if (root === 'account') {
    return 'Settings'
  }

  return 'other'
}

function getActionResourceType(
  action: TelemetryEvent['action']
): TelemetryResourceType | undefined {
  if (action.startsWith('rls_') || POLICY_ACTION_PATTERN.test(action)) {
    return 'policy'
  }

  if (
    action.startsWith('api_key_') ||
    action.startsWith('legacy_api_keys_') ||
    action.startsWith('access_token_') ||
    action.includes('_signing_key_') ||
    action.includes('_api_key_')
  ) {
    return 'key'
  }

  if (BUCKET_ACTION_PATTERN.test(action) || action.startsWith('storage_')) {
    return 'bucket'
  }

  if (
    action.startsWith('edge_function_') ||
    action.startsWith('database_function_') ||
    FUNCTION_ACTION_PATTERN.test(action)
  ) {
    return 'function'
  }

  if (
    action.startsWith('table_') ||
    action.startsWith('import_data_') ||
    TABLE_ACTION_PATTERN.test(action)
  ) {
    return 'table'
  }

  if (action.startsWith('auth_user_') || action.startsWith('auth_users_')) {
    return 'user'
  }

  if (
    action.startsWith('project_') ||
    action.startsWith('org_project_') ||
    action.startsWith('org_projects_') ||
    action.startsWith('home_project_') ||
    action === 'start_project_button_clicked'
  ) {
    return 'project'
  }

  return undefined
}

function getRouteResourceType(pathname?: string): TelemetryResourceType {
  const segments = normalizeRouteSegments(pathname)
  if (segments.length === 0) return 'other'

  const [root, scope, section, subSection, leafSection] = segments

  if (root === 'project' && scope && scope !== '_') {
    if (!section) return 'project'
    if (section === 'editor') return 'table'
    if (section === 'functions') return 'function'

    if (section === 'database') {
      if (subSection === 'tables') return 'table'
      if (subSection === 'functions') return 'function'
      if (subSection === 'policies') return 'policy'
      return 'other'
    }

    if (section === 'storage') {
      if (subSection === 'signing-keys') return 'key'
      if (subSection === 'files' && leafSection === 'policies') return 'policy'
      return 'bucket'
    }

    if (section === 'auth') {
      return subSection === 'users' ? 'user' : 'other'
    }

    if (section === 'realtime') {
      return subSection === 'policies' ? 'policy' : 'other'
    }

    if (section === 'settings') {
      if (subSection === 'api-keys' || subSection === 'jwt') return 'key'
      if (subSection === 'general') return 'project'
      return 'other'
    }

    return 'other'
  }

  if (root === 'account' && scope === 'tokens') {
    return 'key'
  }

  if (root === 'new') {
    return 'project'
  }

  return 'other'
}

export function getTelemetryResourceType(
  action: TelemetryEvent['action'],
  pathname?: string
): TelemetryResourceType {
  return getActionResourceType(action) ?? getRouteResourceType(pathname)
}

export function getTelemetrySource(
  action: TelemetryEvent['action'],
  properties?: unknown
): TelemetrySource {
  if (action.startsWith('command_menu_')) return 'cmd_k'

  if (action.startsWith('assistant_') || action.startsWith('support_assistant_')) {
    return 'assistant'
  }

  if (
    action.startsWith('sidebar_') ||
    action.startsWith('org_submenu_') ||
    action.startsWith('org_menu_') ||
    SIDEBAR_ACTIONS.has(action)
  ) {
    return 'sidebar'
  }

  if (action.endsWith('_link_clicked')) {
    return 'link'
  }

  const trigger = readStringProperty(properties, 'trigger')
  if (trigger === 'sidebar') return 'sidebar'

  if (
    action === 'table_editor_new_item_clicked' &&
    readStringProperty(properties, 'itemType') === 'schema'
  ) {
    return 'sidebar'
  }

  const origin = readStringProperty(properties, 'origin')
  if (origin === 'functions_ai_assistant' || origin === 'ai_assistant') return 'assistant'

  return 'other'
}

export function getStudioSharedTelemetryProperties({
  pathname,
  action,
  properties,
  overrides,
}: {
  pathname?: string
  action: TelemetryEvent['action']
  properties?: unknown
  overrides?: TelemetrySharedPropertyOverrides
}): TelemetrySharedProperties {
  return {
    feature_area: getTelemetryFeatureArea(pathname),
    resource_type: overrides?.resource_type ?? getTelemetryResourceType(action, pathname),
    source: overrides?.source ?? getTelemetrySource(action, properties),
  }
}
