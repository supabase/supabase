import { getRouteApi } from '@tanstack/react-router'
import { ChevronDownIcon, MailIcon, UserPlusIcon } from 'lucide-react'
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from 'ui'

import CreateUserModal from './CreateUserModal'
import InviteUserModal from './InviteUserModal'
import { DropdownMenuItemTooltip } from '@/components/ui/DropdownMenuItemTooltip'
import { ShortcutBadge } from '@/components/ui/ShortcutBadge'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'

const authUsersRouteApi = getRouteApi('/project/$ref/auth/users')

export const AddUserDropdown = () => {
  const showSendInvitation = useIsFeatureEnabled('authentication:show_send_invitation')

  const { can: canInviteUsers } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.AUTH_USERS_WRITE
  )

  const { can: canCreateUsers } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.AUTH_USERS_WRITE
  )

  const updateSearch = useUpdateSearch('/project/$ref/auth/users')
  const inviteVisible = authUsersRouteApi.useSearch({ select: (s) => s.invite })
  const createVisible = authUsersRouteApi.useSearch({ select: (s) => s.new })

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="primary" iconRight={<ChevronDownIcon size={14} strokeWidth={1.5} />}>
            Add user
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="bottom" align="end" className="w-52">
          {showSendInvitation && (
            <DropdownMenuItemTooltip
              className="gap-x-2"
              disabled={!canInviteUsers}
              onClick={() => {
                if (canInviteUsers) void updateSearch({ invite: true }, { replace: false })
              }}
              tooltip={{
                content: { side: 'left', text: 'You need additional permissions to invite users' },
              }}
            >
              <MailIcon size={14} className="shrink-0" />
              <p className="flex-1 min-w-0">Send invitation</p>
              {canInviteUsers && (
                <ShortcutBadge
                  shortcutId={SHORTCUT_IDS.AUTH_USERS_INVITE_USER}
                  className="shrink-0"
                />
              )}
            </DropdownMenuItemTooltip>
          )}

          <DropdownMenuItemTooltip
            className="gap-x-2 pointer-events-auto!"
            disabled={!canCreateUsers}
            onClick={() => {
              if (canCreateUsers) void updateSearch({ new: true }, { replace: false })
            }}
            tooltip={{
              content: { side: 'left', text: 'You need additional permissions to create users' },
            }}
          >
            <UserPlusIcon size={14} className="shrink-0" />
            <p className="flex-1 min-w-0">Create new user</p>
            {canCreateUsers && (
              <ShortcutBadge
                shortcutId={SHORTCUT_IDS.AUTH_USERS_CREATE_USER}
                className="shrink-0"
              />
            )}
          </DropdownMenuItemTooltip>
        </DropdownMenuContent>
      </DropdownMenu>

      <InviteUserModal
        visible={inviteVisible}
        setVisible={(visible) => void updateSearch({ invite: visible }, { replace: false })}
      />
      <CreateUserModal
        visible={createVisible}
        setVisible={(visible) => void updateSearch({ new: visible }, { replace: false })}
      />
    </>
  )
}
