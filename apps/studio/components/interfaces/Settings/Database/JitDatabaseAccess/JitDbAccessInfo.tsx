import dayjs from 'dayjs'
import { toast } from 'sonner'
import { Button, copyToClipboard, Popover, PopoverContent, PopoverTrigger } from 'ui'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import type { JitDbAccessStatusData } from '@/data/jit-db-access/jit-db-access-status-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'

export const JitDbAccessInfo = ({ roles }: { roles: JitDbAccessStatusData['user_roles'] }) => {
  const { data: project } = useSelectedProjectQuery()

  const handleCopyConnectionString = (role: string) => {
    if (!project?.db_host) return
    copyToClipboard(
      `postgres://${encodeURIComponent(role)}:[ACCOUNT_ACCESS_TOKEN]@${project.db_host}:5432/postgres`,
      () => toast.success('Connection string copied')
    )
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button size="tiny" variant="default">
          View your access
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-80 max-w-[calc(100vw-2rem)]"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <div className="flex flex-col gap-y-3 text-left">
          <p className="text-sm font-medium">Your database access</p>
          {roles.map((role) => {
            const isExpired =
              role.expires_at !== undefined && dayjs.unix(role.expires_at).isBefore(dayjs())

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
                {!isExpired && (
                  <Button
                    variant="default"
                    disabled={!project?.db_host}
                    onClick={() => handleCopyConnectionString(role.role)}
                  >
                    Copy connection string
                  </Button>
                )}
              </div>
            )
          })}
          {roles.some(
            (role) =>
              role.expires_at === undefined || !dayjs.unix(role.expires_at).isBefore(dayjs())
          ) && (
            <p className="text-xs text-foreground-lighter">
              Replace [ACCOUNT_ACCESS_TOKEN] with your account access token.
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
