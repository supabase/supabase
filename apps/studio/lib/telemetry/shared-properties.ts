import type {
  MutationTelemetryName,
  TelemetryEntrySource,
  TelemetryEvent,
  TelemetryFeatureArea,
  TelemetryResourceType,
  TelemetrySharedProperties,
} from 'common/telemetry-constants'

const STUDIO_BASE_PATH = '/dashboard'

const PROJECT_FEATURE_AREAS = new Map<string, TelemetryFeatureArea>([
  ['editor', 'Table Editor'],
  ['sql', 'SQL Editor'],
  ['explorer', 'SQL Editor'],
  ['auth', 'Auth'],
  ['storage', 'Storage'],
  ['functions', 'Edge Functions'],
  ['database', 'Database'],
])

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

// Checked before prefix rules and route fallbacks so events whose action prefix or host route
// points at the wrong resource (e.g. command menu, schema switcher, event triggers) stay accurate.
const ACTION_RESOURCE_TYPES: Partial<Record<TelemetryEvent['action'], TelemetryResourceType>> = {
  command_menu_opened: 'other',
  command_menu_search_submitted: 'other',
  command_menu_command_clicked: 'other',
  command_menu_closed: 'other',
  table_editor_schema_selector_updated: 'other',
  rls_event_trigger_banner_create_button_clicked: 'other',
  storage_public_bucket_select_policy_removed: 'policy',
  storage_public_bucket_select_policy_warning_dismiss_button_clicked: 'policy',
  storage_url_signing_key_created: 'key',
  storage_url_signing_key_updated: 'key',
  storage_url_signing_key_removed: 'key',
  realtime_toggle_table_clicked: 'table',
  database_schema_visualizer_find_table_clicked: 'table',
  start_project_button_clicked: 'project',
}

const RESOURCE_ACTION_RESOURCE_TYPES: Partial<Record<string, TelemetryResourceType>> = {
  api_key_create: 'key',
  api_key_delete: 'key',
  project_update: 'project',
  project_pause: 'project',
  project_resume: 'project',
  project_restart: 'project',
  project_restart_services: 'project',
  project_transfer: 'project',
  replica_restart: 'project',
} satisfies Record<MutationTelemetryName, TelemetryResourceType>

const ACTION_RESOURCE_PREFIXES: ReadonlyArray<readonly [string, TelemetryResourceType]> = [
  ['api_key_', 'key'],
  ['legacy_api_keys_', 'key'],
  ['access_token_', 'key'],
  ['storage_', 'bucket'],
  ['edge_function_', 'function'],
  ['table_', 'table'],
  ['import_data_', 'table'],
  ['auth_users_', 'user'],
  ['project_', 'project'],
  ['org_project_', 'project'],
  ['org_projects_', 'project'],
  ['home_project_', 'project'],
]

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
  const [root, scope, section, subSection] = normalizeRouteSegments(pathname)

  if (root === 'project' && scope && scope !== '_') {
    if (section === 'settings') return subSection === 'billing' ? 'Billing' : 'Settings'
    return PROJECT_FEATURE_AREAS.get(section ?? '') ?? 'other'
  }

  if (root === 'org' && scope && scope !== '_') {
    if (section === 'billing' || section === 'usage') return 'Billing'
    if (section && ORG_SETTINGS_SECTIONS.has(section)) return 'Settings'
    return 'other'
  }

  if (root === 'account') return 'Settings'

  return 'other'
}

function getRouteResourceType(pathname?: string): TelemetryResourceType {
  const [root, scope, section, subSection, leafSection] = normalizeRouteSegments(pathname)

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
    if (section === 'auth') return subSection === 'users' ? 'user' : 'other'
    if (section === 'realtime') return subSection === 'policies' ? 'policy' : 'other'
    if (section === 'settings') {
      if (subSection === 'api-keys' || subSection === 'jwt') return 'key'
      if (subSection === 'general') return 'project'
    }
    return 'other'
  }

  if (root === 'account' && scope === 'tokens') return 'key'
  if (root === 'new') return 'project'

  return 'other'
}

export function getTelemetryResourceType(
  action: TelemetryEvent['action'],
  pathname?: string,
  properties?: unknown
): TelemetryResourceType {
  const explicit = ACTION_RESOURCE_TYPES[action]
  if (explicit) return explicit

  if (action === 'resource_action_completed') {
    const resourceAction = readStringProperty(properties, 'resourceAction')
    const resourceType = resourceAction && RESOURCE_ACTION_RESOURCE_TYPES[resourceAction]
    if (resourceType) return resourceType
  }

  if (
    action === 'table_editor_new_item_clicked' &&
    readStringProperty(properties, 'itemType') === 'schema'
  ) {
    return 'other'
  }

  for (const [prefix, resourceType] of ACTION_RESOURCE_PREFIXES) {
    if (action.startsWith(prefix)) return resourceType
  }

  return getRouteResourceType(pathname)
}

export function getTelemetryEntrySource(
  action: TelemetryEvent['action'],
  properties?: unknown
): TelemetryEntrySource {
  if (action.startsWith('command_menu_')) return 'cmd_k'

  if (action.startsWith('assistant_') || action.startsWith('support_assistant_')) {
    return 'assistant'
  }

  if (
    SIDEBAR_ACTIONS.has(action) ||
    action.startsWith('org_submenu_') ||
    action.startsWith('org_menu_')
  ) {
    return 'sidebar'
  }

  if (action.endsWith('_link_clicked')) return 'link'

  if (readStringProperty(properties, 'trigger') === 'sidebar') return 'sidebar'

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
}: {
  pathname?: string
  action: TelemetryEvent['action']
  properties?: unknown
}): TelemetrySharedProperties {
  return {
    feature_area: getTelemetryFeatureArea(pathname),
    resource_type: getTelemetryResourceType(action, pathname, properties),
    entry_source: getTelemetryEntrySource(action, properties),
  }
}
