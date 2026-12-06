import dayjs from 'dayjs'
import { toast } from 'sonner'
import { Button, copyToClipboard } from 'ui'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import type { JitDbAccessStatusData } from '@/data/jit-db-access/jit-db-access-status-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'

export const JitDbAccessInfo = ({ roles }: { roles: JitDbAccessStatusData['user_roles'] }) => {
  return (
    <div className="flex flex-col gap-y-3 text-left">
      {roles.map((role) => {
        const isExpired =
          role.expires_at !== undefined && dayjs.unix(role.expires_at).isBefore(dayjs())

        const allowedCidrs = [
          ...(role.allowed_networks?.allowed_cidrs ?? []),
          ...(role.allowed_networks?.allowed_cidrs_v6 ?? []),
        ]

        return (
          <div key={role.role} className="flex flex-col items-start gap-y-1">
            <code className="max-w-full break-all">{role.role}</code>
            <span className="text-xs text-foreground-lighter">
              {role.expires_at !== undefined ? (
                <>
                  {isExpired ? 'Expired on ' : 'Expires on '}
                  <TimestampInfo className="text-xs" utcTimestamp={role.expires_at * 1000} />
                </>
              ) : (
                'Never expires'
              )}
            </span>
            {role.branches_only && (
              <p className="text-xs text-foreground-lighter">Preview branches only</p>
            )}
            {allowedCidrs.length > 0 && (
              <div className="text-xs text-foreground-lighter">
                <p>Allowed IP ranges</p>
                {allowedCidrs.map(({ cidr }) => (
                  <p key={cidr} className="font-mono break-all">
                    {cidr}
                  </p>
                ))}
              </div>
            )}
            {!isExpired && <JitDbAccessConnectionStringButton role={role.role} />}
          </div>
        )
      })}
      {roles.some(
        (role) => role.expires_at === undefined || !dayjs.unix(role.expires_at).isBefore(dayjs())
      ) && (
        <p className="text-xs text-foreground-lighter">
          Replace [ACCOUNT_ACCESS_TOKEN] with your account access token.
        </p>
      )}
    </div>
  )
}

export const JitDbAccessConnectionStringButton = ({ role }: { role: string }) => {
  const { data: project } = useSelectedProjectQuery()

  const handleCopyConnectionString = (role: string) => {
    if (!project?.db_host) return
    copyToClipboard(
      `postgres://${encodeURIComponent(role)}:[ACCOUNT_ACCESS_TOKEN]@${project.db_host}:5432/postgres`,
      () => toast.success('Connection string copied')
    )
  }

  return (
    <Button
      variant="default"
      disabled={!project?.db_host}
      onClick={() => handleCopyConnectionString(role)}
    >
      Copy connection string
    </Button>
  )
}
