import { defineAppHotkeys } from '@tanstack/react-hotkeys'

/**
 * Shortcuts scoped to the Storage Files (bucket list) page.
 *
 * The shared list-page shortcuts (focus search, create new item) are reused
 * directly from `list-page.ts`. Only bucket-specific actions live here.
 */
export const storageBucketsHotkeys = defineAppHotkeys({
  'storage-buckets.refresh': {
    hotkey: 'Shift+R',
    meta: { name: 'Refresh buckets', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'storage-buckets.clear-sort': {
    hotkey: ['S', 'C'],
    meta: { name: 'Reset bucket sort', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
})
