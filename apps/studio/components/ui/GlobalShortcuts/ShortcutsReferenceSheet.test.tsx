import { HotkeyManager, useHotkeys, type AppHotkeyId } from '@tanstack/react-hotkeys'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ShortcutsReferenceSheet } from './ShortcutsReferenceSheet'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'
import { customRender } from '@/tests/lib/custom-render'

const ACTIVE_SHORTCUT_IDS = ['command-menu.open', 'nav.home'] satisfies AppHotkeyId[]

const ACTIVE_DATABASE_SHORTCUT_IDS = [
  ...ACTIVE_SHORTCUT_IDS,
  'nav.database-tables',
] satisfies AppHotkeyId[]

const ACTIVE_GLOBAL_ACTION_SHORTCUT_IDS = [
  ...ACTIVE_SHORTCUT_IDS,
  'ai-assistant.toggle',
  'inline-editor.toggle',
  'connect.open-sheet',
] satisfies AppHotkeyId[]

const ACTIVE_AUTH_SHORTCUT_IDS = [...ACTIVE_SHORTCUT_IDS, 'nav.auth-users'] satisfies AppHotkeyId[]

const ACTIVE_FUNCTION_DETAIL_NAV_SHORTCUT_IDS = [
  ...ACTIVE_SHORTCUT_IDS,
  'nav.function-detail-overview',
] satisfies AppHotkeyId[]

const ACTIVE_REALTIME_NAV_SHORTCUT_IDS = [
  ...ACTIVE_SHORTCUT_IDS,
  'nav.realtime-inspector',
] satisfies AppHotkeyId[]

const ACTIVE_REALTIME_INSPECTOR_SHORTCUT_IDS = [
  ...ACTIVE_SHORTCUT_IDS,
  'realtime-inspector.join-channel',
  'realtime-inspector.toggle-listening',
  'realtime-inspector.broadcast',
  'realtime-inspector.copy-message',
] satisfies AppHotkeyId[]

const ACTIVE_SURFACE_SHORTCUT_IDS = [
  ...ACTIVE_SHORTCUT_IDS,
  'auth-users.refresh',
  'functions-detail.open-test',
  'functions-overview.interval-15min',
  'functions-list.refresh',
  'logs-preview.refresh',
  'sql-editor.format',
  'storage-buckets.refresh',
  'storage-explorer.refresh',
] satisfies AppHotkeyId[]

const ACTIVE_PLATFORM_WEBHOOKS_SHORTCUT_IDS = [
  ...ACTIVE_SHORTCUT_IDS,
  'platform-webhooks.edit-endpoint',
  'platform-webhooks.copy-endpoint-url',
  'platform-webhooks.retry-delivery',
  'platform-webhooks.copy-payload',
] satisfies AppHotkeyId[]

const ACTIVE_PROJECT_SETTINGS_SHORTCUT_IDS = [
  ...ACTIVE_SHORTCUT_IDS,
  'nav.project-settings-general',
  'api-keys.new-publishable',
  'jwt-keys.create-standby',
  'log-drains.add-destination',
] satisfies AppHotkeyId[]

/** Registers the app hotkeys the way the pages that own them do. */
const RegisteredShortcuts = ({ ids }: { ids: AppHotkeyId[] }) => {
  useHotkeys(ids.map((id) => ({ hotkey: appHotkeys[id], callback: () => {} })))
  return null
}

const renderShortcutsReferenceSheet = (ids: AppHotkeyId[] = ACTIVE_SHORTCUT_IDS) => {
  const onOpenChange = vi.fn()

  customRender(
    <>
      <RegisteredShortcuts ids={ids} />
      <ShortcutsReferenceSheet open onOpenChange={onOpenChange} />
    </>
  )

  return { onOpenChange }
}

// Typing isn't the behaviour under test, so paste the whole query in one go
const searchFor = async (user: ReturnType<typeof userEvent.setup>, query: string) => {
  await user.click(screen.getByLabelText('Search shortcuts'))
  await user.paste(query)
}

describe('ShortcutsReferenceSheet', () => {
  afterEach(() => {
    HotkeyManager.resetInstance()
  })

  it('renders the grouped shortcut list by default', async () => {
    renderShortcutsReferenceSheet()

    expect(await screen.findByText('Keyboard shortcuts')).toBeInTheDocument()
    expect(screen.getByLabelText('Search shortcuts')).toBeInTheDocument()
    expect(screen.getByText('Command Menu')).toBeInTheDocument()
    expect(screen.getByText('Navigation')).toBeInTheDocument()
    expect(screen.queryByText('Global Navigation')).not.toBeInTheDocument()
    expect(screen.queryByText('Database Navigation')).not.toBeInTheDocument()
    expect(screen.getByText('Open command menu')).toBeInTheDocument()
    expect(screen.getByText('Go to Project Overview')).toBeInTheDocument()
  })

  it('shows only active shortcuts in a group when the group label matches the search', async () => {
    const user = userEvent.setup()

    renderShortcutsReferenceSheet()

    await searchFor(user, 'navigation')

    expect(screen.getByText('Navigation')).toBeInTheDocument()
    expect(screen.getByText('Go to Project Overview')).toBeInTheDocument()
    expect(screen.queryByText('Command Menu')).not.toBeInTheDocument()
    expect(screen.queryByText('Go to Database')).not.toBeInTheDocument()
  })

  it('keeps the parent group header when only an item label matches', async () => {
    const user = userEvent.setup()

    renderShortcutsReferenceSheet()

    await searchFor(user, 'Go to Project Overview')

    expect(screen.getByText('Navigation')).toBeInTheDocument()
    expect(screen.getByText('Go to Project Overview')).toBeInTheDocument()
    expect(screen.queryByText('Open command menu')).not.toBeInTheDocument()
    expect(screen.queryByText('Command Menu')).not.toBeInTheDocument()
  })

  it('shows the database navigation section when database shortcuts are active', async () => {
    renderShortcutsReferenceSheet(ACTIVE_DATABASE_SHORTCUT_IDS)

    expect(await screen.findByText('Global Navigation')).toBeInTheDocument()
    expect(screen.getByText('Database Navigation')).toBeInTheDocument()
    expect(screen.queryByText(/^Navigation$/)).not.toBeInTheDocument()
    expect(screen.getByText('Go to Tables')).toBeInTheDocument()
  })

  it('shows the global actions section when global action shortcuts are active', async () => {
    renderShortcutsReferenceSheet(ACTIVE_GLOBAL_ACTION_SHORTCUT_IDS)

    expect(await screen.findByText('Global Actions')).toBeInTheDocument()
    expect(screen.getByText('Toggle AI Assistant panel')).toBeInTheDocument()
    expect(screen.getByText('Toggle inline SQL editor')).toBeInTheDocument()
    expect(screen.getByText('Open Connect sheet')).toBeInTheDocument()
    expect(screen.getByText('O')).toBeInTheDocument()
    expect(screen.getAllByText('then').length).toBeGreaterThan(0)
    expect(screen.getByText('C')).toBeInTheDocument()
    expect(screen.queryByText('AI Assistant')).not.toBeInTheDocument()
    expect(screen.queryByText('Inline Editor')).not.toBeInTheDocument()
  })

  it('shows the auth navigation section when auth shortcuts are active', async () => {
    renderShortcutsReferenceSheet(ACTIVE_AUTH_SHORTCUT_IDS)

    expect(await screen.findByText('Global Navigation')).toBeInTheDocument()
    expect(screen.getByText('Auth Navigation')).toBeInTheDocument()
    expect(screen.queryByText(/^Navigation$/)).not.toBeInTheDocument()
    expect(screen.getByText('Go to Users')).toBeInTheDocument()
  })

  it('shows the edge function tabs section when function tab shortcuts are active', async () => {
    renderShortcutsReferenceSheet(ACTIVE_FUNCTION_DETAIL_NAV_SHORTCUT_IDS)

    expect(await screen.findByText('Global Navigation')).toBeInTheDocument()
    expect(screen.getByText('Edge Function Tabs')).toBeInTheDocument()
    expect(screen.queryByText('Edge Function Page Navigation')).not.toBeInTheDocument()
    expect(screen.getByText('Go to Overview')).toBeInTheDocument()
  })

  it('shows the realtime navigation section when realtime shortcuts are active', async () => {
    renderShortcutsReferenceSheet(ACTIVE_REALTIME_NAV_SHORTCUT_IDS)

    expect(await screen.findByText('Global Navigation')).toBeInTheDocument()
    expect(screen.getByText('Realtime Navigation')).toBeInTheDocument()
    expect(screen.getByText('Go to Inspector')).toBeInTheDocument()
  })

  it('uses human labels for realtime inspector shortcut groups', async () => {
    renderShortcutsReferenceSheet(ACTIVE_REALTIME_INSPECTOR_SHORTCUT_IDS)

    expect(await screen.findByText('Realtime Inspector')).toBeInTheDocument()
    expect(screen.getByText('Join a channel')).toBeInTheDocument()
    expect(screen.getByText('Start/Stop listening')).toBeInTheDocument()
    expect(screen.getByText('Broadcast a message')).toBeInTheDocument()
    expect(screen.getByText('Copy selected message')).toBeInTheDocument()
    expect(screen.queryByText('realtime-inspector')).not.toBeInTheDocument()
  })

  it('uses human labels for active surface shortcut groups', async () => {
    renderShortcutsReferenceSheet(ACTIVE_SURFACE_SHORTCUT_IDS)

    expect(await screen.findByText('Auth Users')).toBeInTheDocument()
    expect(screen.getByText('Edge Function Actions')).toBeInTheDocument()
    expect(screen.getByText('Edge Function Overview')).toBeInTheDocument()
    expect(screen.getByText('Edge Functions')).toBeInTheDocument()
    expect(screen.getByText('Logs Explorer')).toBeInTheDocument()
    expect(screen.getByText('SQL Editor')).toBeInTheDocument()
    expect(screen.getByText('Storage Buckets')).toBeInTheDocument()
    expect(screen.getByText('Storage File Explorer')).toBeInTheDocument()
    expect(screen.queryByText('auth-users')).not.toBeInTheDocument()
    expect(screen.queryByText('functions-detail')).not.toBeInTheDocument()
    expect(screen.queryByText('functions-list')).not.toBeInTheDocument()
    expect(screen.queryByText('functions-overview')).not.toBeInTheDocument()
    expect(screen.queryByText('logs-preview')).not.toBeInTheDocument()
    expect(screen.queryByText('sql-editor')).not.toBeInTheDocument()
    expect(screen.queryByText('storage-buckets')).not.toBeInTheDocument()
    expect(screen.queryByText('storage-explorer')).not.toBeInTheDocument()
  })

  it('shows the platform webhooks section with human labels when webhooks shortcuts are active', async () => {
    renderShortcutsReferenceSheet(ACTIVE_PLATFORM_WEBHOOKS_SHORTCUT_IDS)

    expect(await screen.findByText('Platform Webhooks')).toBeInTheDocument()
    expect(screen.getByText('Edit endpoint')).toBeInTheDocument()
    expect(screen.getByText('Copy endpoint URL')).toBeInTheDocument()
    expect(screen.getByText('Retry delivery')).toBeInTheDocument()
    expect(screen.getByText('Copy payload')).toBeInTheDocument()
    expect(screen.queryByText('platform-webhooks')).not.toBeInTheDocument()
  })

  it('shows project settings navigation and action sections with human labels', async () => {
    renderShortcutsReferenceSheet(ACTIVE_PROJECT_SETTINGS_SHORTCUT_IDS)

    expect(await screen.findByText('Project Settings Navigation')).toBeInTheDocument()
    expect(screen.getByText('API Keys')).toBeInTheDocument()
    expect(screen.getByText('JWT Keys')).toBeInTheDocument()
    expect(screen.getByText('Log Drains')).toBeInTheDocument()
    expect(screen.getByText('Go to General')).toBeInTheDocument()
    expect(screen.getByText('New publishable key')).toBeInTheDocument()
    expect(screen.getByText('Create standby key')).toBeInTheDocument()
    expect(screen.getByText('Add destination')).toBeInTheDocument()
    expect(screen.queryByText('api-keys')).not.toBeInTheDocument()
    expect(screen.queryByText('jwt-keys')).not.toBeInTheDocument()
    expect(screen.queryByText('log-drains')).not.toBeInTheDocument()
  })

  it('does not show inactive database shortcuts in search results', async () => {
    const user = userEvent.setup()

    renderShortcutsReferenceSheet()

    await searchFor(user, 'Go to Tables')

    expect(screen.getByText('No matching shortcuts found')).toBeInTheDocument()
    expect(screen.queryByText('Database Navigation')).not.toBeInTheDocument()
  })

  it('hides shortcuts whose registration is soft-disabled', async () => {
    const Registered = () => {
      useHotkeys([
        { hotkey: appHotkeys['command-menu.open'], callback: () => {} },
        { hotkey: appHotkeys['nav.home'], callback: () => {}, options: { enabled: false } },
      ])
      return null
    }

    customRender(
      <>
        <Registered />
        <ShortcutsReferenceSheet open onOpenChange={vi.fn()} />
      </>
    )

    expect(await screen.findByText('Open command menu')).toBeInTheDocument()
    expect(screen.queryByText('Go to Project Overview')).not.toBeInTheDocument()
  })

  it('shows the page-specific name a registration passes in meta', async () => {
    const Registered = () => {
      useHotkeys([
        {
          hotkey: appHotkeys['list-page.focus-search'],
          callback: () => {},
          options: { meta: { name: 'Search tables' } },
        },
      ])
      return null
    }

    customRender(
      <>
        <Registered />
        <ShortcutsReferenceSheet open onOpenChange={vi.fn()} />
      </>
    )

    expect(await screen.findByText('Search tables')).toBeInTheDocument()
    expect(screen.queryByText('Focus search')).not.toBeInTheDocument()
  })

  it('shows a clear button when searching and resets the list when clicked', async () => {
    const user = userEvent.setup()

    renderShortcutsReferenceSheet()

    await searchFor(user, 'navigation')

    expect(screen.getByRole('button', { name: 'Clear search' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear search' }))

    expect(screen.getByLabelText('Search shortcuts')).toHaveValue('')
    expect(screen.getByText('Command Menu')).toBeInTheDocument()
    expect(screen.getByText('Navigation')).toBeInTheDocument()
  })

  it.each(['⌘Esc', 'Mod+/'])('does not search shortcut values like %s', async (query) => {
    const user = userEvent.setup()

    renderShortcutsReferenceSheet()

    await searchFor(user, query)

    expect(screen.getByText('No matching shortcuts found')).toBeInTheDocument()
    expect(screen.queryByText('Navigation')).not.toBeInTheDocument()
  })
})
