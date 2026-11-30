import { defineAppHotkeys } from '@tanstack/react-hotkeys'

import { SHORTCUT_REFERENCE_GROUPS } from './referenceGroups'
import { advisorsNavHotkeys } from './registry/advisors-nav'
import { advisorsPageHotkeys } from './registry/advisors-page'
import { apiKeysHotkeys } from './registry/api-keys'
import { authNavHotkeys } from './registry/auth-nav'
import { authUsersHotkeys } from './registry/auth-users'
import { databaseNavHotkeys } from './registry/database-nav'
import { explorerHotkeys } from './registry/explorer'
import { functionsDetailHotkeys } from './registry/functions-detail'
import { functionsDetailNavHotkeys } from './registry/functions-detail-nav'
import { functionsListHotkeys } from './registry/functions-list'
import { functionsNavHotkeys } from './registry/functions-nav'
import { functionsOverviewHotkeys } from './registry/functions-overview'
import { jwtKeysHotkeys } from './registry/jwt-keys'
import { listPageHotkeys } from './registry/list-page'
import { logDrainsHotkeys } from './registry/log-drains'
import { logsPreviewHotkeys } from './registry/logs-preview'
import { observabilityNavHotkeys } from './registry/observability-nav'
import { observabilityPageHotkeys } from './registry/observability-page'
import { orgAuditLogsHotkeys } from './registry/org-audit-logs'
import { orgIntegrationsHotkeys } from './registry/org-integrations'
import { orgOAuthAppsHotkeys } from './registry/org-oauth-apps'
import { orgPrivateAppsHotkeys } from './registry/org-private-apps'
import { orgProjectsHotkeys } from './registry/org-projects'
import { orgSettingsNavHotkeys } from './registry/org-settings-nav'
import { orgTeamHotkeys } from './registry/org-team'
import { platformWebhooksHotkeys } from './registry/platform-webhooks'
import { projectSettingsNavHotkeys } from './registry/project-settings-nav'
import { realtimeInspectorHotkeys } from './registry/realtime-inspector'
import { realtimeNavHotkeys } from './registry/realtime-nav'
import { schemaVisualizerHotkeys } from './registry/schema-visualizer'
import { sqlEditorHotkeys } from './registry/sql-editor'
import { storageBucketsHotkeys } from './registry/storage-buckets'
import { storageExplorerHotkeys } from './registry/storage-explorer'
import { storageNavHotkeys } from './registry/storage-nav'
import { tableEditorHotkeys } from './registry/table-editor'
import { unifiedLogsHotkeys } from './registry/unified-logs'
import { PRODUCT_NAME } from '@/lib/constants/compute'
/**
 * Every Studio shortcut, declared once. Ids are a storage contract: users'
 * custom hotkeys are saved by id, so renaming an id drops their changes.
 *
 * Register one with `useHotkey(appHotkeys['results.copy-csv'], handleCopy)`.
 */
export const appHotkeys = defineAppHotkeys({
  'command-menu.open': {
    hotkey: 'Mod+K',
    meta: { name: 'Open command menu' },
  },
  'ai-assistant.toggle': {
    hotkey: 'Mod+I',
    meta: { name: 'Toggle AI Assistant panel', group: SHORTCUT_REFERENCE_GROUPS.GLOBAL_ACTIONS },
  },
  'inline-editor.toggle': {
    hotkey: 'Mod+E',
    meta: { name: 'Toggle inline SQL editor', group: SHORTCUT_REFERENCE_GROUPS.GLOBAL_ACTIONS },
  },
  'results.copy-markdown': {
    hotkey: 'Mod+Shift+M',
    meta: { name: 'Copy results as Markdown', commandMenu: true },
  },
  'results.copy-json': {
    hotkey: 'Mod+Shift+J',
    meta: { name: 'Copy results as JSON', commandMenu: true },
  },
  'results.copy-csv': {
    hotkey: 'Mod+Shift+C',
    meta: { name: 'Copy results as CSV', commandMenu: true },
  },
  'results.download-csv': {
    hotkey: 'Mod+Shift+D',
    meta: { name: 'Download results as CSV', commandMenu: true },
  },
  'ai-assistant.new-chat': {
    hotkey: ['A', 'N'],
    meta: { name: 'Start new chat', showInSettings: false },
  },
  'ai-assistant.maximize': {
    hotkey: ['A', '='],
    meta: { name: 'Open chat in Explorer', showInSettings: false },
  },
  'ai-assistant.copy-chat-id': {
    hotkey: ['A', 'C'],
    meta: { name: 'Copy chat ID', showInSettings: false },
  },
  'ai-assistant.toggle-history': {
    hotkey: ['A', 'Y'],
    meta: { name: 'Toggle chat history', showInSettings: false },
  },
  'ai-assistant.open-permissions': {
    hotkey: ['A', 'P'],
    meta: { name: 'Permission settings', showInSettings: false },
  },
  'ai-assistant.cancel-edit': {
    hotkey: 'Mod+Escape',
    meta: { name: 'Cancel AI Assistant edit', showInSettings: false },
  },
  'data-table.toggle-filters': {
    hotkey: 'Mod+B',
    meta: { name: 'Toggle filter sidebar', showInSettings: false, commandMenu: true },
  },
  'data-table.reset-filters': {
    hotkey: 'Mod+Escape',
    meta: { name: 'Reset filters', showInSettings: false, commandMenu: true },
  },
  'data-table.reset-columns': {
    hotkey: 'Mod+U',
    meta: { name: 'Reset columns', showInSettings: false, commandMenu: true },
  },
  'data-table.toggle-live': {
    hotkey: 'Mod+J',
    meta: { name: 'Toggle live mode', showInSettings: false },
  },
  'action-bar.save': {
    hotkey: 'Mod+Enter',
    meta: { name: 'Save form', showInSettings: false },
  },
  'nav.home': {
    hotkey: ['G', 'H'],
    meta: {
      name: 'Go to Project Overview',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL,
      showInSettings: false,
    },
  },
  'nav.table-editor': {
    hotkey: ['G', 'T'],
    meta: {
      name: 'Go to Table Editor',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL,
      showInSettings: false,
    },
  },
  'nav.sql-editor': {
    hotkey: ['G', 'S'],
    meta: {
      name: 'Go to SQL Editor',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL,
      showInSettings: false,
    },
  },
  'nav.database': {
    hotkey: ['G', 'D'],
    meta: {
      name: 'Go to Database',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL,
      showInSettings: false,
    },
  },
  'nav.auth': {
    hotkey: ['G', 'A'],
    meta: {
      name: 'Go to Authentication',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL,
      showInSettings: false,
    },
  },
  'nav.storage': {
    hotkey: ['G', 'B'],
    meta: {
      name: 'Go to Storage',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL,
      showInSettings: false,
    },
  },
  'nav.functions': {
    hotkey: ['G', 'F'],
    meta: {
      name: 'Go to Edge Functions',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL,
      showInSettings: false,
    },
  },
  'nav.compute': {
    hotkey: ['G', 'C'],
    meta: {
      name: `Go to ${PRODUCT_NAME}`,
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL,
      showInSettings: false,
    },
  },
  'nav.realtime': {
    hotkey: ['G', 'R'],
    meta: {
      name: 'Go to Realtime',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL,
      showInSettings: false,
    },
  },
  'nav.advisors': {
    hotkey: ['G', 'V'],
    meta: {
      name: 'Go to Issues',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL,
      showInSettings: false,
    },
  },
  'nav.observability': {
    hotkey: ['G', 'U'],
    meta: {
      name: 'Go to Observability',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL,
      showInSettings: false,
    },
  },
  'nav.logs': {
    hotkey: ['G', 'L'],
    meta: {
      name: 'Go to Logs',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL,
      showInSettings: false,
    },
  },
  'nav.integrations': {
    hotkey: ['G', 'I'],
    meta: {
      name: 'Go to Integrations',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL,
      showInSettings: false,
    },
  },
  'nav.settings': {
    hotkey: ['G', ','],
    meta: {
      name: 'Go to Project Settings',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL,
      showInSettings: false,
    },
  },
  'nav.org-projects': {
    hotkey: ['G', 'P'],
    meta: {
      name: 'Go to Projects',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL,
      showInSettings: false,
    },
  },
  'nav.org-team': {
    hotkey: ['G', 'M'],
    meta: {
      name: 'Go to Team',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL,
      showInSettings: false,
    },
  },
  'nav.org-integrations': {
    hotkey: ['G', 'I'],
    meta: {
      name: 'Go to Organization Integrations',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL,
      showInSettings: false,
    },
  },
  'nav.org-usage': {
    hotkey: ['G', 'U'],
    meta: {
      name: 'Go to Usage',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL,
      showInSettings: false,
    },
  },
  'nav.org-billing': {
    hotkey: ['G', 'B'],
    meta: {
      name: 'Go to Billing',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL,
      showInSettings: false,
    },
  },
  'nav.org-settings': {
    hotkey: ['G', ','],
    meta: {
      name: 'Go to Organization Settings',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL,
      showInSettings: false,
    },
  },
  'shortcuts.open-reference': {
    hotkey: 'Shift+?',
    meta: { name: 'Show all keyboard shortcuts', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'connect.open-sheet': {
    hotkey: ['O', 'C'],
    meta: {
      name: 'Open Connect sheet',
      group: SHORTCUT_REFERENCE_GROUPS.GLOBAL_ACTIONS,
      showInSettings: false,
    },
    options: { ignoreInputs: true },
  },

  // Org settings sub-page navigation chord registration
  ...orgSettingsNavHotkeys,
  // Org OAuth Apps page shortcut registration
  ...orgOAuthAppsHotkeys,
  // Org Team page shortcut registration
  ...orgTeamHotkeys,
  // Org Integrations page shortcut registration
  ...orgIntegrationsHotkeys,
  // Org Projects page shortcut registration
  ...orgProjectsHotkeys,
  // Org Private Apps page shortcut registration
  ...orgPrivateAppsHotkeys,
  // Org Audit Logs page shortcut registration
  ...orgAuditLogsHotkeys,

  // Table editor shortcut registration
  ...tableEditorHotkeys,

  // Unified Logs page shortcut registration
  ...unifiedLogsHotkeys,

  // SQL editor shortcut registration
  ...sqlEditorHotkeys,

  // Schema visualizer shortcut registration
  ...schemaVisualizerHotkeys,

  // Shared list-page shortcut registration
  ...listPageHotkeys,

  // Database sub-page navigation chord registration
  ...databaseNavHotkeys,

  // Explorer notebook shortcut registration
  ...explorerHotkeys,

  // Auth users page shortcut registration
  ...authUsersHotkeys,
  // Auth sub-page navigation chord registration
  ...authNavHotkeys,

  // Storage sub-page navigation chord registration
  ...storageNavHotkeys,
  // Storage Files (bucket list) page shortcut registration
  ...storageBucketsHotkeys,
  // Storage Explorer (file browser) shortcut registration
  ...storageExplorerHotkeys,

  // Edge Functions sub-page navigation chord registration
  ...functionsNavHotkeys,
  // Edge Functions overview (list) page shortcut registration
  ...functionsListHotkeys,
  // Per-function detail layout shortcut registration
  ...functionsDetailHotkeys,
  // Per-function detail tab navigation registration
  ...functionsDetailNavHotkeys,
  // Per-function Overview tab shortcut registration
  ...functionsOverviewHotkeys,

  // Realtime sub-page navigation chord registration
  ...realtimeNavHotkeys,
  // Realtime Inspector page shortcut registration
  ...realtimeInspectorHotkeys,

  // Observability sub-page navigation chord registration
  ...observabilityNavHotkeys,
  // Observability shared page-action shortcut registration
  ...observabilityPageHotkeys,
  // Advisors sub-page navigation chord registration
  ...advisorsNavHotkeys,
  // Advisors lint page shortcut registration
  ...advisorsPageHotkeys,

  // LogsPreviewer shortcut registration
  ...logsPreviewHotkeys,

  // Platform Webhooks page shortcut registration
  ...platformWebhooksHotkeys,

  // Project Settings sub-page navigation and page action shortcut registration
  ...projectSettingsNavHotkeys,
  ...apiKeysHotkeys,
  ...jwtKeysHotkeys,
  ...logDrainsHotkeys,
})

declare module '@tanstack/react-hotkeys' {
  interface Register {
    appHotkeys: typeof appHotkeys
  }

  interface HotkeyMeta {
    /** Lists the shortcut in Account → Preferences → Keyboard shortcuts. Defaults to `true`. */
    showInSettings?: boolean
    /** Adds the shortcut to the Cmd+K command menu while it is registered. */
    commandMenu?: boolean
  }
}
