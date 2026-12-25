import { act, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { LayoutSidebarProvider, SIDEBAR_KEYS } from './LayoutSidebarProvider'
import type { AssistantScope } from '@/lib/ai/assistant-scope'
import { sidebarManagerState } from '@/state/sidebar-manager-state'
import { customRender } from '@/tests/lib/custom-render'

const state = vi.hoisted(() => ({
  scope: { type: 'none' } as AssistantScope,
  track: vi.fn(),
}))

// The scope itself is covered by assistant-scope.test.ts. Here it's an input, so a test can
// say "on an org page" without standing up the flag, the router and the organization query.
vi.mock('@/hooks/misc/useAssistantScope', () => ({ useAssistantScope: () => state.scope }))
vi.mock('@/lib/telemetry/track', () => ({ useTrack: () => state.track }))

const resetSidebarManagerState = () => {
  Object.keys(sidebarManagerState.sidebars).forEach((id) => {
    sidebarManagerState.unregisterSidebar(id)
  })
  sidebarManagerState.closeActive()
}

// An org page has no project ref, so no project lookup runs
const ORG_URL = '/org/acme/usage'

describe('LayoutSidebarProvider Assistant registration by scope', () => {
  beforeEach(() => {
    resetSidebarManagerState()
    state.track.mockClear()
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  test('registers the Assistant for an org scope, with no project selected', async () => {
    state.scope = { type: 'org', orgSlug: 'acme' }

    customRender(<LayoutSidebarProvider>{null}</LayoutSidebarProvider>, { initialUrl: ORG_URL })

    await waitFor(() => {
      expect(sidebarManagerState.sidebars[SIDEBAR_KEYS.AI_ASSISTANT]).toBeDefined()
    })
  })

  test('does not register the project-only editor panel for an org scope', async () => {
    state.scope = { type: 'org', orgSlug: 'acme' }

    customRender(<LayoutSidebarProvider>{null}</LayoutSidebarProvider>, { initialUrl: ORG_URL })

    await waitFor(() => {
      expect(sidebarManagerState.sidebars[SIDEBAR_KEYS.AI_ASSISTANT]).toBeDefined()
    })
    expect(sidebarManagerState.sidebars[SIDEBAR_KEYS.EDITOR_PANEL]).toBeUndefined()
  })

  test('does not register the Assistant when there is no scope', async () => {
    state.scope = { type: 'none' }

    customRender(<LayoutSidebarProvider>{null}</LayoutSidebarProvider>, { initialUrl: ORG_URL })

    // The panels that always register show the provider has finished mounting
    await waitFor(() => {
      expect(sidebarManagerState.sidebars[SIDEBAR_KEYS.HELP_PANEL]).toBeDefined()
    })
    expect(sidebarManagerState.sidebars[SIDEBAR_KEYS.AI_ASSISTANT]).toBeUndefined()
  })

  test('tracks opening the Assistant in org scope with the org event, without remembering it as the last sidebar', async () => {
    state.scope = { type: 'org', orgSlug: 'acme' }

    customRender(<LayoutSidebarProvider>{null}</LayoutSidebarProvider>, { initialUrl: ORG_URL })
    await waitFor(() => {
      expect(sidebarManagerState.sidebars[SIDEBAR_KEYS.AI_ASSISTANT]).toBeDefined()
    })

    act(() => {
      sidebarManagerState.openSidebar(SIDEBAR_KEYS.AI_ASSISTANT)
    })

    await waitFor(() => {
      expect(state.track).toHaveBeenCalledWith('organization_assistant_opened')
    })
    // The last-opened sidebar is stored per project, and an org page has none
    expect(localStorage.length).toBe(0)
  })

  test('tracks nothing when a sidebar opens with no project and no org scope', async () => {
    state.scope = { type: 'none' }

    customRender(<LayoutSidebarProvider>{null}</LayoutSidebarProvider>, { initialUrl: ORG_URL })
    await waitFor(() => {
      expect(sidebarManagerState.sidebars[SIDEBAR_KEYS.HELP_PANEL]).toBeDefined()
    })

    act(() => {
      sidebarManagerState.openSidebar(SIDEBAR_KEYS.HELP_PANEL)
    })

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50))
    })
    expect(state.track).not.toHaveBeenCalled()
  })
})
