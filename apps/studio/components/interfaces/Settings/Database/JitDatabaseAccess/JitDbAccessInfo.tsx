import dayjs from 'dayjs'
import { useId, useState } from 'react'
import { toast } from 'sonner'
import {
  Card,
  CardContent,
  cn,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import { InlineLink } from '@/components/ui/InlineLink'
import type { JitDbAccessStatusData } from '@/data/jit-db-access/jit-db-access-status-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'

export const JitDbAccessInfo = ({ roles }: { roles: JitDbAccessStatusData['user_roles'] }) => {
  const [selectedRole, setSelectedRole] = useState('')
  const roleSelectId = useId()
  const activeRoles = roles.filter(
    (role) => role.expires_at === undefined || !dayjs.unix(role.expires_at).isBefore(dayjs())
  )
  const connectionRole =
    activeRoles.find((role) => role.role === selectedRole)?.role ?? activeRoles[0]?.role

  return (
    <>
      <div className="flex flex-col gap-y-3">
        <p className="text-sm text-foreground-light">Roles and settings</p>
        <Card>
          {roles.map((role) => {
            const isExpired =
              role.expires_at !== undefined && dayjs.unix(role.expires_at).isBefore(dayjs())

            const allowedCidrs = [
              ...(role.allowed_networks?.allowed_cidrs ?? []),
              ...(role.allowed_networks?.allowed_cidrs_v6 ?? []),
            ]
            return (
              <CardContent key={role.role}>
                <div className="flex items-center justify-between mb-1">
                  <code className="text-sm max-w-full break-all">{role.role}</code>
                  <p className="text-xs text-foreground-lighter">
                    {role.expires_at !== undefined ? (
                      <>
                        {isExpired ? 'Expired on ' : 'Expires on '}
                        <TimestampInfo className="text-xs" utcTimestamp={role.expires_at * 1000} />
                      </>
                    ) : (
                      'Never expires'
                    )}
                  </p>
                </div>
                {role.branches_only && (
                  <p className="text-xs text-foreground-lighter">Preview branches only</p>
                )}
                {allowedCidrs.length > 0 && (
                  <p className="text-xs text-foreground-lighter flex items-center gap-x-1">
                    <span>Allowed IP ranges:</span>
                    {allowedCidrs.map((x) => x.cidr).join(', ')}
                  </p>
                )}
              </CardContent>
            )
          })}
        </Card>
      </div>

      {connectionRole && (
        <div className="flex flex-col gap-y-4">
          {activeRoles.length > 0 && (
            <>
              <div className="flex flex-col gap-y-2">
                <label htmlFor={roleSelectId} className="text-sm text-foreground-light">
                  Connect as
                </label>
                <Select value={connectionRole} onValueChange={setSelectedRole}>
                  <SelectTrigger id={roleSelectId}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {activeRoles.map((role) => (
                      <SelectItem key={role.role} value={role.role}>
                        {role.role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <JitDbAccessConnectionString role={connectionRole} variant="read-only" />
            </>
          )}
        </div>
      )}
    </>
  )
}

export const JitDbAccessConnectionString = ({
  role,
  variant = 'editable',
}: {
  role: string
  variant?: 'editable' | 'read-only'
}) => {
  const inputId = useId()
  const { data: project } = useSelectedProjectQuery()
  const connectionString = project?.db_host
    ? `postgres://${encodeURIComponent(role)}:[ACCOUNT_ACCESS_TOKEN]@${project.db_host}:5432/postgres?sslmode=require`
    : ''

  return (
    <div
      className={cn(
        'w-full flex flex-col gap-y-2',
        variant === 'editable' && 'mt-3 border-t border-dashed pt-4'
      )}
    >
      <label
        htmlFor={inputId}
        className={cn(
          'text-sm',
          variant === 'read-only' ? 'text-foreground-light' : 'text-foreground'
        )}
      >
        Connection string
      </label>
      <Input
        id={inputId}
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
        Replace <code>[ACCOUNT_ACCESS_TOKEN]</code> with a token from{' '}
        <InlineLink href="/account/tokens">Access Tokens</InlineLink>. Scope it to this project with
        “Database token access: Read only” or use a full-access token.
      </p>
    </div>
  )
}
