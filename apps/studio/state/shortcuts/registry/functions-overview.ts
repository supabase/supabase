import { defineAppHotkeys } from '@tanstack/react-hotkeys'

/**
 * Shortcuts scoped to the per-function Overview tab (the new flag-gated UI).
 *
 * The interval picker uses an `I + <letter>` chord matching the first letter
 * of the interval's unit (M=minute, H=hour, T=three-hour, D=day).
 */
export const functionsOverviewHotkeys = defineAppHotkeys({
  'functions-overview.interval-15min': {
    hotkey: ['I', 'M'],
    meta: { name: 'Show last 15 minutes', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'functions-overview.interval-1hr': {
    hotkey: ['I', 'H'],
    meta: { name: 'Show last hour', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'functions-overview.interval-3hr': {
    hotkey: ['I', 'T'],
    meta: { name: 'Show last 3 hours', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'functions-overview.interval-1day': {
    hotkey: ['I', 'D'],
    meta: { name: 'Show last day', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'functions-overview.refresh': {
    hotkey: 'Shift+R',
    meta: { name: 'Refresh function stats', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'functions-overview.open-logs': {
    hotkey: ['O', 'L'],
    meta: { name: 'Open logs', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
})
