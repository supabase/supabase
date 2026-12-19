import { defineAppHotkeys } from '@tanstack/react-hotkeys'

import { SHORTCUT_REFERENCE_GROUPS } from '../referenceGroups'

export const orgAuditLogsHotkeys = defineAppHotkeys({
  'org.audit-logs-refresh': {
    hotkey: 'Shift+R',
    meta: {
      name: 'Refresh audit logs',
      group: SHORTCUT_REFERENCE_GROUPS.ORG_AUDIT_LOGS,
      commandMenu: true,
    },
    options: { ignoreInputs: true },
  },
})
