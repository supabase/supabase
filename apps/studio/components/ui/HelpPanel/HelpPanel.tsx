import { IS_PLATFORM } from 'common'
import { ChevronLeftIcon, XIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import SVG from 'react-inlinesvg'
import { Button } from 'ui'
import { useSnapshot } from 'valtio'

import { ASSISTANT_SUGGESTIONS } from './HelpPanel.constants'
import { HelpSection } from './HelpSection'
import type { SupportFormUrlKeys } from '@/components/interfaces/Support/SupportForm.utils'
import {
  SupportForm,
  SupportFormStatusButton,
} from '@/components/interfaces/Support/SupportSidebarForm'
import { FeedbackWidget } from '@/components/layouts/Navigation/LayoutHeader/FeedbackDropdown/FeedbackWidget'
import { SIDEBAR_KEYS } from '@/components/layouts/ProjectLayout/LayoutSidebar/LayoutSidebarProvider'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { BASE_PATH } from '@/lib/constants'
import { useAiAssistantStateSnapshot } from '@/state/ai-assistant-state'
import { helpPanelState } from '@/state/help-panel-state'
import { useSidebarManagerSnapshot } from '@/state/sidebar-manager-state'

const VIEW_TITLES = {
  home: 'Help & Support',
  support: 'Contact support',
  feedback: 'Feedback',
} as const

export const HelpPanel = ({
  onClose,
  projectRef,
  supportLinkQueryParams,
}: {
  onClose: () => void
  projectRef: string | undefined
  supportLinkQueryParams: Partial<SupportFormUrlKeys> | undefined
}) => {
  const snap = useAiAssistantStateSnapshot()
  const { openSidebar, closeSidebar } = useSidebarManagerSnapshot()
  const helpSnap = useSnapshot(helpPanelState)
  const [view, setView] = useState<'home' | 'support' | 'feedback'>(
    () => helpPanelState.requestedView
  )

  useEffect(() => {
    if (helpSnap.requestedView !== 'home') {
      setView(helpSnap.requestedView)
      helpPanelState.requestedView = 'home'
    }
  }, [helpSnap.requestedView])

  const isSupportView = view === 'support'
  const isHomeView = view === 'home'
  const openAssistant = () => {
    onClose()
    openSidebar(SIDEBAR_KEYS.AI_ASSISTANT)
    snap.newChat(ASSISTANT_SUGGESTIONS)
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex h-(--header-height) items-center justify-between gap-2 border-b pl-4 pr-3">
        <div className="flex min-w-0 items-center gap-1.5 text-xs">
          {!isHomeView && (
            <ButtonTooltip
              variant="text"
              className="h-7 w-7"
              onClick={() => setView('home')}
              icon={<ChevronLeftIcon strokeWidth={1.5} />}
              tooltip={{ content: { side: 'bottom', text: 'Back' } }}
            />
          )}
          <span className="truncate">{VIEW_TITLES[view]}</span>
        </div>
        <div className="flex items-center gap-2">
          <SupportFormStatusButton />
          <ButtonTooltip
            variant="text"
            className="w-7 h-7"
            onClick={() => closeSidebar(SIDEBAR_KEYS.HELP_PANEL)}
            icon={<XIcon strokeWidth={1.5} />}
            tooltip={{ content: { side: 'bottom', text: 'Close' } }}
          />
        </div>
      </div>
      <div className="flex-1 overflow-hidden">
        {isSupportView && <SupportForm initialParams={supportLinkQueryParams} />}
        {view === 'feedback' && (
          // The id keeps the panel out of screenshots FeedbackWidget attaches
          <div id="feedback-widget" className="h-full overflow-y-auto">
            <FeedbackWidget
              onClose={() => setView('home')}
              onSwitchToIssueOptions={() => setView('home')}
            />
          </div>
        )}
        {isHomeView && (
          <div className="flex h-full flex-col overflow-y-auto pb-5">
            <HelpSection
              excludeIds={['discord']}
              isPlatform={IS_PLATFORM}
              projectRef={projectRef}
              supportLinkQueryParams={supportLinkQueryParams}
              onAssistantClick={openAssistant}
              onSupportClick={() => {
                setView('support')
                return false
              }}
            />
            <div className="flex flex-col gap-3 border-t py-5">
              <div className="px-5 flex flex-col gap-0.5">
                <h5 className="text-foreground">Feedback</h5>
                <p className="text-xs text-foreground-lighter text-balance">
                  Have an idea to improve Supabase? Let us know.
                </p>
              </div>
              <div className="px-5">
                <Button variant="default" size="tiny" onClick={() => setView('feedback')}>
                  Leave feedback
                </Button>
              </div>
            </div>
            <div className="flex flex-col gap-4 border-t pt-5">
              <div className="px-5 flex flex-col gap-0.5">
                <h5 className="text-foreground">Community support</h5>
                <p className="text-xs text-foreground-lighter text-balance">
                  Our Discord community can help with code-related issues. Many questions are
                  answered in minutes.
                </p>
              </div>
              <div className="px-5">
                <div
                  className="relative space-y-2 overflow-hidden rounded-sm px-4 py-4 pb-12 shadow-md"
                  style={{ background: '#404EED' }}
                >
                  <a
                    href="https://discord.supabase.com"
                    target="_blank"
                    rel="noreferrer"
                    className="group dark block cursor-pointer"
                  >
                    <img
                      className="absolute inset-0 h-full w-full object-cover opacity-50 transition-opacity group-hover:opacity-40"
                      src={`${BASE_PATH}/img/support/discord-bg-small.jpg`}
                      alt="Discord illustration"
                    />
                    <Button
                      variant="secondary"
                      size="tiny"
                      className="bg-white hover:bg-white/90"
                      icon={<SVG src={`${BASE_PATH}/img/discord-icon.svg`} className="h-4 w-4" />}
                    >
                      <span style={{ color: '#404EED' }}>Join us on Discord</span>
                    </Button>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
