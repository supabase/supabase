import { useLocation } from '@tanstack/react-router'
import { useParams } from 'common'
import { ChevronLeftIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { ReactNode } from 'react'
import { cn } from 'ui'
import { CommandMenuTriggerInput } from 'ui-patterns/CommandMenu'

import { AdminStudioButton } from './AdminStudioButton'
import { BreadcrumbsView } from './BreadcrumbsView'
import { HomeIcon } from './HomeIcon'
import { LayoutHeaderDivider } from './LayoutHeaderDivider'
import { LocalVersionPopover } from './LocalVersionPopover'
import { MergeRequestButton } from './MergeRequestButton'
import { ConnectSheet } from '@/components/interfaces/ConnectSheet/ConnectSheet'
import { InboxButton } from '@/components/interfaces/Inbox/InboxButton'
import { LocalDropdown } from '@/components/interfaces/LocalDropdown'
import { UserDropdown } from '@/components/interfaces/UserDropdown'
import { AssistantButton } from '@/components/layouts/AppLayout/AssistantButton'
import { OrganizationDropdown } from '@/components/layouts/AppLayout/OrganizationDropdown'
import { ProjectDropdown } from '@/components/layouts/AppLayout/ProjectDropdown'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { HelpButton } from '@/components/ui/HelpPanel/HelpButton'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { IS_PLATFORM } from '@/lib/constants'
import { useTrack } from '@/lib/telemetry/track'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useIsShortcutEnabled } from '@/state/shortcuts/useIsShortcutEnabled'

interface LayoutHeaderProps {
  customHeaderComponents?: ReactNode
  breadcrumbs?: unknown[]
  headerTitle?: string
  backToDashboardURL?: string
}

export const LayoutHeader = ({
  customHeaderComponents,
  breadcrumbs = [],
  headerTitle,
  backToDashboardURL,
}: LayoutHeaderProps) => {
  const pathname = useLocation({ select: (location) => location.pathname })
  const { ref: projectRef, slug } = useParams()
  const { data: selectedOrganization } = useSelectedOrganizationQuery()
  const track = useTrack()

  const commandMenuEnabled = useIsShortcutEnabled(SHORTCUT_IDS.COMMAND_MENU_OPEN)

  const isAccountPage = pathname.startsWith('/account')

  // show org selection if we are on a project page or on a explicit org route
  const showOrgSelection = slug || (selectedOrganization && projectRef)

  return (
    <>
      <header className="hidden md:flex h-11 md:h-12 items-center shrink-0 border-b">
        {backToDashboardURL && isAccountPage && (
          <div className="flex items-center justify-center border-r flex-0 md:hidden h-full aspect-square">
            <DynamicLink
              href={backToDashboardURL}
              onClick={() => track('header_back_to_dashboard_clicked')}
              className="flex items-center justify-center border-none bg-transparent! rounded-md min-w-[30px] w-[30px] h-[30px] text-foreground-lighter hover:text-foreground transition-colors"
            >
              <ChevronLeftIcon strokeWidth={1.5} size={16} />
            </DynamicLink>
          </div>
        )}
        <div
          className={cn(
            'flex items-center justify-between h-full pr-3 flex-1 overflow-x-auto gap-x-8 pl-4'
          )}
        >
          <div className="flex md:hidden items-center text-sm not-sr-only">
            <AnimatePresence>
              {headerTitle && (
                <motion.div
                  className="flex items-center -ml-1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{
                    duration: 0.15,
                    ease: 'easeOut',
                  }}
                >
                  <LayoutHeaderDivider />
                  <span className="text-foreground">{headerTitle}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="hidden md:flex items-center text-sm">
            <HomeIcon />
            <div className="flex items-center md:pl-2">
              {showOrgSelection && IS_PLATFORM ? (
                <>
                  <LayoutHeaderDivider className="hidden md:block" />
                  <OrganizationDropdown />
                </>
              ) : null}

              <AnimatePresence>
                {projectRef && (
                  <motion.div
                    className="flex items-center"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{
                      duration: 0.15,
                      ease: 'easeOut',
                    }}
                  >
                    {IS_PLATFORM && <LayoutHeaderDivider />}
                    <ProjectDropdown />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <AnimatePresence>
              {headerTitle && (
                <motion.div
                  className="flex items-center"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{
                    duration: 0.15,
                    ease: 'easeOut',
                  }}
                >
                  <LayoutHeaderDivider />
                  <span className="text-foreground">{headerTitle}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {projectRef && (
                <motion.div
                  className="ml-3 items-center gap-x-2 flex"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{
                    duration: 0.15,
                    ease: 'easeOut',
                  }}
                >
                  {IS_PLATFORM && <MergeRequestButton />}
                  <AdminStudioButton />
                </motion.div>
              )}
            </AnimatePresence>
            <BreadcrumbsView defaultValue={breadcrumbs} />
          </div>
          <div className="flex items-center gap-x-2">
            {customHeaderComponents && customHeaderComponents}
            {!IS_PLATFORM && <LocalVersionPopover />}
            <div className="flex items-center gap-1 md:gap-2">
              <CommandMenuTriggerInput
                showShortcut={IS_PLATFORM ? commandMenuEnabled : undefined}
                placeholder="Search..."
                className={cn(
                  'hidden md:flex md:min-w-32 xl:min-w-32 rounded-full',
                  '[&_.command-shortcut]:border-none',
                  '[&_.command-shortcut]:pr-2',
                  '[&_.command-shortcut]:bg-transparent',
                  '[&_.command-shortcut]:text-foreground-lighter',
                  '[&_.command-shortcut]:shadow-none'
                )}
              />
              <HelpButton />
              <AnimatePresence initial={false}>
                {!!projectRef && <AssistantButton />}
              </AnimatePresence>
              <InboxButton />
            </div>
            {IS_PLATFORM ? (
              <UserDropdown triggerClassName="hidden md:flex" />
            ) : (
              <LocalDropdown triggerClassName="hidden md:flex" />
            )}
          </div>
        </div>
      </header>

      <ConnectSheet />
    </>
  )
}
