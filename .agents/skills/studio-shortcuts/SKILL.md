---
name: studio-shortcuts
description: Keyboard shortcut conventions for Supabase Studio. Use when adding
  shortcuts for repeated actions, toolbars, list/table operations, or sub-page
  navigation, or when adding a search/filter Input (staged-Escape handler). Covers
  the app hotkey declarations, useHotkey, ShortcutTooltip/ShortcutBadge, the Cmd+K
  section, the reference sheet, and collisions.
---

# Studio Keyboard Shortcuts

When Studio UI changes introduce or materially alter repeated user actions, consider whether keyboard shortcut coverage should be added or updated. Shortcuts use the shared Studio shortcut system and must be discoverable from the visible UI.

## Rules

- Never add a one-off `keydown` listener for a normal Studio action. Declare it as an app hotkey and register it with `useHotkey` from `@tanstack/react-hotkeys`.
- Every registered shortcut is exposed where the action is visible, via `ShortcutTooltip`, `ShortcutBadge`, or a command-menu badge.
- `G then …` chords are reserved for navigation.
- Avoid broad `Mod+letter` shortcuts that overlap common browser, editor, system, copy/save/search, or devtools behavior.
- Before adding a shortcut, check the registry and any remaining non-registry listeners for collisions.
- Every search/filter `<Input>` gets `onKeyDown={onSearchInputEscape(...)}` — see [Search inputs](#search-inputs).

## Preferred pattern

Studio uses TanStack Hotkeys directly. Load its skills (`@tanstack/react-hotkeys#react-hotkeys`, `@tanstack/hotkeys#app-hotkeys`) for the library rules.

- Declare the shortcut in `apps/studio/state/shortcuts/registry/*` (or the root list in `appHotkeys.ts`): `{ hotkey, meta: { name, group?, showInSettings?, commandMenu? }, options? }`. The id is a storage key for users' custom hotkeys, so don't rename it, and keep ids unique across files: a later spread silently replaces an earlier entry.
- Each registry file wraps its object in `defineAppHotkeys(...)`, so the file type-checks its own entries. A new file also needs a spread in `appHotkeys.ts`. Components import from `appHotkeys`, not from a registry file. Code that needs one file's hotkeys as a set may import that file, as `eventMatchesAnyShortcut` in `components/grid/SupabaseGrid.utils.ts` does.
- Register it where the action lives: `useHotkey(appHotkeys['results.copy-csv'], handleCopy, { enabled })`. For a list built from data, such as tabs or menu items, use `useHotkeys`.
- Gate availability with `enabled`. Don't keep it enabled and return early from the callback.
- For a shared hotkey whose action is page-specific, pass `meta: { name: 'Search tables' }`. Cmd+K and the reference sheet show that name; the settings row keeps the declared one.
- `meta.commandMenu: true` lists the shortcut in Cmd+K while it is registered. Picking it runs the registered callback through `trigger()`; there is nothing to wire per call site.
- Surface visible actions with `ShortcutTooltip`, `ShortcutBadge`, or `<Shortcut>` (registers and wraps the element in the tooltip). They show the user's custom binding.
- Prefer scoped, mnemonic sequential chords over global modifier chords.
- Set `showInSettings: false` on contextual shortcuts (scoped to a specific page state, sheet, or panel).
- Active shortcuts appear in the reference sheet (`Shift+?`) automatically. Group names come from `meta.group`; set group ordering via `SHORTCUT_REFERENCE_GROUP_ORDER` (and labels for `SHORTCUT_REFERENCE_GROUPS` via `SHORTCUT_REFERENCE_GROUP_LABELS`) in `apps/studio/state/shortcuts/referenceGroups.ts`, or add prefix-group labels to `GROUP_LABELS` in `apps/studio/components/ui/GlobalShortcuts/ShortcutsReferenceSheet.tsx`.
- For sheet-scoped shortcuts (active only while a `<Sheet>` is open), register inside the sheet component gated by the `open` prop (`{ enabled: open }`). `apps/studio/components/interfaces/Platform/Webhooks/PlatformWebhooksDeliveryDetailsSheet.tsx` is the canonical example. A shortcut that _opens_ a sheet from anywhere is global instead, gated by whatever makes the action valid (e.g. `useConnectSheetShortcut` checks project health).
- In tests, assert on the real registration (`getAppHotkeyRegistration` in `tests/lib/hotkeys.ts`) and run it with `registration.trigger()`. Don't mock `@tanstack/react-hotkeys`.

## Search inputs

Every `<Input>` used as a search or filter field must include the staged-Escape handler from `apps/studio/lib/keyboard.ts`:

```tsx
import { onSearchInputEscape } from '@/lib/keyboard'

;<Input
  value={query}
  onChange={(e) => setQuery(e.target.value)}
  onKeyDown={onSearchInputEscape(query, setQuery)}
/>
```

Behavior:

- **Escape while the input has a value** → clears the value, keeps focus (so a second Escape then blurs)
- **Escape while the input is empty** → blurs the input
- Stops propagation on Escape so the keystroke does not accidentally close a parent dialog or sheet

When pairing with `useHotkey(appHotkeys['list-page.focus-search'], ...)` to focus a search input via keyboard, always also add `onSearchInputEscape` on the same input — focus and escape-to-blur are always a pair.

## Key files

`apps/studio/state/shortcuts/appHotkeys.ts`, `apps/studio/state/shortcuts/registry/*`, `apps/studio/components/interfaces/App/StudioHotkeysProvider.tsx`, `apps/studio/components/ui/GlobalShortcuts/ShortcutCommands.tsx`, `apps/studio/components/ui/Shortcut*.tsx`, `apps/studio/lib/keyboard.ts`.

## Tests

E2E tests for a feature with shortcuts cover both click interactions and the keyboard path — see `studio-e2e-tests`.
