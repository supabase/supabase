import { act, screen, waitFor } from '@testing-library/react'
import { ResizablePanel, ResizablePanelGroup } from 'ui'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'

import { LayoutSidebar } from './index'
import { LayoutSidebarProvider, SIDEBAR_KEY_VALUES, SIDEBAR_KEYS } from './LayoutSidebarProvider'
import { MobileSheetProvider } from '@/components/layouts/Navigation/NavigationBar/MobileSheetContext'
import { searchEnum } from '@/lib/search-params'
import { sidebarManagerState } from '@/state/sidebar-manager-state'
import { customRender } from '@/tests/lib/custom-render'

const sidebarSearchSchema = z.object({
  sidebar: searchEnum(SIDEBAR_KEY_VALUES),
})

vi.mock('@/components/ui/AIAssistantPanel/AIAssistant', () => ({
  AIAssistant: () => <div data-testid="ai-assistant-sidebar">AI Assistant</div>,
}))

vi.mock('@/components/ui/EditorPanel/EditorPanel', () => ({
  EditorPanel: () => <div data-testid="editor-panel-sidebar">Editor Panel</div>,
}))

vi.mock('@/components/ui/AdvisorPanel/AdvisorPanel', () => ({
  AdvisorPanel: () => <div data-testid="advisor-panel-sidebar">Advisor Panel</div>,
}))

const mockProject = {
  id: 1,
  ref: 'default',
  name: 'Project 1',
  status: 'ACTIVE_HEALTHY' as const,
  organization_id: 1,
  cloud_provider: 'AWS',
  region: 'us-east-1',
  inserted_at: new Date().toISOString(),
  subscription_id: 'subscription-1',
  db_host: 'db.supabase.co',
  is_branch_enabled: false,
  is_physical_backups_enabled: false,
  restUrl: 'https://project-1.supabase.co',
}

let mockProjectData: typeof mockProject | undefined = mockProject

vi.mock('@/hooks/misc/useSelectedProject', () => ({
  useSelectedProjectQuery: () => {
    // Access the variable at runtime when the function is called
    return {
      data: mockProjectData,
    }
  },
}))

vi.mock('@/hooks/misc/useSelectedOrganization', () => ({
  useSelectedOrganizationQuery: () => ({
    data: {
      id: 1,
      name: 'Organization 1',
      slug: 'test-org',
      plan: { id: 'free', name: 'Free' },
      managed_by: 'supabase',
      is_owner: true,
      billing_email: 'billing@example.com',
      billing_partner: null,
      usage_billing_enabled: false,
      stripe_customer_id: 'stripe-1',
      subscription_id: 'subscription-1',
      organization_requires_mfa: false,
      opt_in_tags: [],
      restriction_status: null,
      restriction_data: null,
      organization_missing_address: false,
      requires_indirect_tax_declaration: false,
    },
  }),
}))

vi.mock('@/lib/telemetry/track', () => ({
  useTrack: () => vi.fn(),
}))

const resetSidebarManagerState = () => {
  Object.keys(sidebarManagerState.sidebars).forEach((id) => {
    sidebarManagerState.unregisterSidebar(id)
  })
  sidebarManagerState.closeActive()
}

describe('LayoutSidebar', () => {
  afterEach(() => {
    resetSidebarManagerState()
    localStorage.clear()
  })

  const renderSidebar = (initialUrl = '/project/default') =>
    customRender(
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel>
          <div />
        </ResizablePanel>
        <LayoutSidebarProvider>
          <MobileSheetProvider>
            <LayoutSidebar />
          </MobileSheetProvider>
        </LayoutSidebarProvider>
      </ResizablePanelGroup>,
      { initialUrl, searchValidator: sidebarSearchSchema }
    )

  it('does not render when there is no active sidebar', () => {
    renderSidebar()

    expect(screen.queryByTestId('ai-assistant-sidebar')).toBeNull()
  })

  it('renders the active sidebar content when toggled on', async () => {
    renderSidebar()

    await waitFor(() => {
      expect(sidebarManagerState.sidebars[SIDEBAR_KEYS.AI_ASSISTANT]).toBeDefined()
    })

    act(() => {
      sidebarManagerState.toggleSidebar(SIDEBAR_KEYS.AI_ASSISTANT)
    })

    const sidebar = await screen.findByTestId('ai-assistant-sidebar')
    expect(sidebar).toBeTruthy()
  })

  describe('at organization level', () => {
    beforeEach(() => {
      // Set project to undefined to simulate org-level (no project)
      mockProjectData = undefined
    })

    afterEach(() => {
      // Reset to project data for other tests
      mockProjectData = mockProject
    })

    it('registers only the advisor panel, so project-related sidebars cannot be toggled', async () => {
      renderSidebar()

      // Advisor panel doesn't require a project, so it is still registered
      await waitFor(() => {
        expect(sidebarManagerState.sidebars[SIDEBAR_KEYS.ADVISOR_PANEL]).toBeDefined()
      })
      expect(sidebarManagerState.sidebars[SIDEBAR_KEYS.AI_ASSISTANT]).toBeUndefined()
      expect(sidebarManagerState.sidebars[SIDEBAR_KEYS.EDITOR_PANEL]).toBeUndefined()

      // Try to toggle AI_ASSISTANT - should not work since it's not registered
      act(() => {
        sidebarManagerState.toggleSidebar(SIDEBAR_KEYS.AI_ASSISTANT)
      })

      // Should not render since it's not registered
      expect(screen.queryByTestId('ai-assistant-sidebar')).toBeNull()
      expect(screen.queryByTestId('editor-panel-sidebar')).toBeNull()

      // Advisor panel should work
      act(() => {
        sidebarManagerState.toggleSidebar(SIDEBAR_KEYS.ADVISOR_PANEL)
      })

      expect(await screen.findByTestId('advisor-panel-sidebar')).toBeTruthy()
    })
  })

  it('auto-opens when sidebar query param matches a registered sidebar', async () => {
    renderSidebar('/project/default?sidebar=ai-assistant')
    expect(await screen.findByTestId('ai-assistant-sidebar')).toBeTruthy()
  })
})
