import dayjs from 'dayjs'
import { toast } from 'sonner'
import { Input } from 'ui-patterns/DataInputs/Input'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import { InlineLink } from '@/components/ui/InlineLink'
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
            {!isExpired && <JitDbAccessConnectionString role={role.role} />}
          </div>
        )
      })}
    </div>
  )
}

export const JitDbAccessConnectionString = ({ role }: { role: string }) => {
  const { data: project } = useSelectedProjectQuery()
  const connectionString = project?.db_host
    ? `postgres://${encodeURIComponent(role)}:[ACCOUNT_ACCESS_TOKEN]@${project.db_host}:5432/postgres`
    : ''

  return (
    <div className="w-full border-t border-dashed pt-4 flex flex-col gap-y-2">
      <p className="text-sm text-foreground-light">Connection string</p>
      <Input
        aria-label={`Connection string for ${role}`}
        readOnly
        copy={!!connectionString}
        disabled={!connectionString}
        value={connectionString}
        placeholder="Loading connection string..."
        className="font-mono"
        containerClassName="w-full"
        onCopied={() => toast.success('Connection string copied')}
      />
      <p className="text-xs text-foreground-lighter">
        Replace [ACCOUNT_ACCESS_TOKEN] with a personal access token from{' '}
        <InlineLink href="/account/tokens">Access Tokens</InlineLink>. Use a scoped token that
        includes this project with at least Read only for Database token access. An existing
        full-access token also works. The token uses your active access rule for this role.
      </p>
    </div>
  )
}
