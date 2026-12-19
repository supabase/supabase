import { defineAppHotkeys } from '@tanstack/react-hotkeys'

/**
 * Shortcuts scoped to the Platform Webhooks pages (org and project level).
 *
 * List-page actions (focus search, create new endpoint) reuse the shared
 * `list-page` IDs directly — only webhook-specific actions live here.
 */
export const platformWebhooksHotkeys = defineAppHotkeys({
  'platform-webhooks.edit-endpoint': {
    hotkey: 'Shift+E',
    meta: { name: 'Edit endpoint', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'platform-webhooks.copy-endpoint-url': {
    hotkey: 'Shift+U',
    meta: { name: 'Copy endpoint URL', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'platform-webhooks.retry-delivery': {
    hotkey: 'Shift+R',
    meta: { name: 'Retry delivery', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'platform-webhooks.copy-payload': {
    hotkey: 'Shift+C',
    meta: { name: 'Copy payload', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
})
