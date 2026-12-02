import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { useDevToolbar } from 'dev-tools'
import { FlaskConicalIcon, Loader2Icon, ScrollTextIcon, User2Icon } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useState } from 'react'
import {
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  singleThemes,
} from 'ui'

import { ButtonTooltip } from '../ui/ButtonTooltip'
import {
  useFeaturePreviewModal,
  useIsHolidayDecorationsEnabled,
} from './App/FeaturePreview/FeaturePreviewContext'
import { DevToolbarMenuGroup } from './DevToolbarMenuGroup'
import { TimezoneDropdown } from './UserDropdown/TimezoneDropdown'
import { SantaHat } from '@/components/ui/Holiday/SantaHat'
import { ProfileImage } from '@/components/ui/ProfileImage'
import { UpgradePlanButton } from '@/components/ui/UpgradePlanButton'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useShowUpgradeCta } from '@/hooks/misc/useShowUpgradeCta'
import { IS_PLATFORM } from '@/lib/constants'
import { useProfileNameAndPicture } from '@/lib/profile'
import { useTrack } from '@/lib/telemetry/track'
import { useAppStateSnapshot } from '@/state/app-state'

export function UserDropdown({
  triggerClassName,
  contentClassName,
}: {
  triggerClassName?: string
  contentClassName?: string
}) {
  const navigate = useNavigate()
  const pathname = useLocation({ select: (location) => location.pathname })
  const currentRoute = useLocation({ select: (location) => location.href })
  const { theme, setTheme } = useTheme()
  const appStateSnapshot = useAppStateSnapshot()
  const profileShowEmailEnabled = useIsFeatureEnabled('profile:show_email')
  const { username, avatarUrl, primaryEmail, isLoading } = useProfileNameAndPicture()

  const { toggleFeaturePreviewModal } = useFeaturePreviewModal()
  const hasHolidayDecorations = useIsHolidayDecorationsEnabled()
  const track = useTrack()
  const { isAvailable: isDevToolbarAvailable } = useDevToolbar()
  const shouldShowSectionSeparator = IS_PLATFORM || isDevToolbarAvailable

  // The upgrade CTA is org-scoped, so only enable it on routes where an org is in scope.
  // Excludes /account/*, /organizations, /new, marketing routes, etc. Gating the hook here
  // also skips fetching organization data on routes where the CTA can't render.
  const isOrgScopedRoute = pathname.startsWith('/project/') || pathname.startsWith('/org/')
  const { showUpgradeCta } = useShowUpgradeCta({ enabled: isOrgScopedRoute })

  const [isOpen, setIsOpen] = useState(false)

  return (
    <DropdownMenu
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open)
        if (open) track('header_user_dropdown_opened')
      }}
    >
      {/* The trigger clips its own overflow, so the hat hangs off this wrapper instead. */}
      <div className={cn('relative shrink-0', triggerClassName)}>
        <DropdownMenuTrigger asChild className="border shrink-0 px-3">
          <ButtonTooltip
            className="[&>span]:flex px-0 py-0 rounded-full overflow-hidden h-8 w-8"
            tooltip={{ content: { text: 'Account settings' } }}
          >
            {isLoading ? (
              <div className="w-full h-full flex items-center justify-center">
                <Loader2Icon className="animate-spin text-foreground-lighter" size={16} />
              </div>
            ) : (
              <ProfileImage alt={username} src={avatarUrl} className="w-8 h-8 rounded-md" />
            )}
          </ButtonTooltip>
        </DropdownMenuTrigger>
        {hasHolidayDecorations && !isLoading && (
          // The trigger is a circle, so a hat on the square corner would hang
          // in empty space. Sits on the curve at about 11 o'clock instead.
          <SantaHat
            className="absolute left-0.5 -top-2 size-5"
            style={{ transform: 'rotate(-18deg)' }}
          />
        )}
      </div>

      <DropdownMenuContent side="bottom" align="end" className={contentClassName}>
        {IS_PLATFORM && (
          <>
            <div className="px-2 py-1 flex flex-col gap-0 text-sm">
              {!!username ? (
                <>
                  <span title={username} className="w-full text-left text-foreground truncate">
                    {username}
                  </span>
                  {primaryEmail !== username && profileShowEmailEnabled && (
                    <span
                      title={primaryEmail}
                      className="w-full text-left text-foreground-light text-xs truncate"
                    >
                      {primaryEmail}
                    </span>
                  )}
                </>
              ) : (
                <span title={primaryEmail} className="w-full text-left text-foreground truncate">
                  {primaryEmail}
                </span>
              )}
            </div>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuItem className="flex gap-2 cursor-pointer" asChild>
                <Link
                  to="/account/me"
                  onClick={() => {
                    if (pathname !== '/account/me') {
                      appStateSnapshot.setLastRouteBeforeVisitingAccountPage(currentRoute)
                    }
                  }}
                >
                  <User2Icon size={14} strokeWidth={1.5} className="text-foreground-lighter" />
                  Account
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                className="flex gap-2 cursor-pointer"
                onClick={() => toggleFeaturePreviewModal(true)}
              >
                <FlaskConicalIcon size={14} strokeWidth={1.5} className="text-foreground-lighter" />
                Feature previews
              </DropdownMenuItem>
              <DropdownMenuItem className="flex gap-2 cursor-pointer" asChild>
                <a href="https://supabase.com/changelog" target="_blank" rel="noopener noreferrer">
                  <ScrollTextIcon size={14} strokeWidth={1.5} className="text-foreground-lighter" />
                  Changelog
                </a>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </>
        )}

        {shouldShowSectionSeparator && <DropdownMenuSeparator />}

        <DevToolbarMenuGroup />

        <DropdownMenuGroup>
          <DropdownMenuLabel>Theme</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={theme}
            onValueChange={(value) => {
              setTheme(value)
            }}
          >
            {singleThemes.map((theme) => (
              <DropdownMenuRadioItem
                key={theme.value}
                value={theme.value}
                className="cursor-pointer"
              >
                {theme.name}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <TimezoneDropdown />
        </DropdownMenuGroup>

        {showUpgradeCta && (
          <>
            <DropdownMenuSeparator />
            <div className="p-1">
              <UpgradePlanButton
                source="user_dropdown"
                plan="Pro"
                className="w-full justify-center"
                onClick={() => {
                  track('upgrade_cta_clicked', { placement: 'user_dropdown' })
                  setIsOpen(false)
                }}
              />
            </div>
          </>
        )}
        {IS_PLATFORM && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                className="cursor-pointer"
                onSelect={() => {
                  navigate({ to: '/logout' })
                }}
              >
                Sign out
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
