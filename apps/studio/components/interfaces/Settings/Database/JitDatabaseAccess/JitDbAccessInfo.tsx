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

import {
  buildTokenConnectionString,
  resolveConnectionString,
} from '@/components/interfaces/ConnectSheet/ConnectionString.utils'
import {
  appendHighAvailabilitySslParams,
  buildConnectionStringPooler,
  getConnectionStrings,
} from '@/components/interfaces/ConnectSheet/DatabaseSettings.utils'
import { AlertError } from '@/components/ui/AlertError'
import { InlineLink } from '@/components/ui/InlineLink'
import { useSupavisorConfigurationQuery } from '@/data/database/supavisor-configuration-query'
import type { JitDbAccessStatusData } from '@/data/jit-db-access/jit-db-access-status-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { IS_PLATFORM } from '@/lib/constants'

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
  const methodId = useId()
  const [method, setMethod] = useState<'direct' | 'session'>('direct')
  const { data: project, isPending: isProjectPending } = useSelectedProjectQuery()
  const supportsSharedPooler = IS_PLATFORM && !!project && !project.high_availability
  const pooler = useSupavisorConfigurationQuery(
    { projectRef: project?.ref },
    { enabled: method === 'session' && supportsSharedPooler }
  )
  const sharedConfiguration = pooler.data?.find(
    (configuration) => configuration.database_type === 'PRIMARY'
  )
  const connectionInfo = {
    db_host: project?.db_host ?? '',
    db_name: 'postgres',
    db_user: 'postgres',
    db_port: 5432,
  }
  const connectionStringsShared = getConnectionStrings({
    connectionInfo,
    poolingInfo: sharedConfiguration
      ? {
          connectionString: sharedConfiguration.connection_string,
          db_host: sharedConfiguration.db_host,
          db_name: sharedConfiguration.db_name,
          db_port: sharedConfiguration.db_port,
          db_user: sharedConfiguration.db_user,
        }
      : undefined,
    metadata: { projectRef: project?.ref },
  })
  const connectionStringPooler = buildConnectionStringPooler({
    deploymentMode: { isPlatform: true, isCli: false, isSelfHosted: false },
    connectionInfo,
    connectionStringsShared,
    ipv4Addon: false,
    isHighAvailability: false,
  })
  const directSource = project?.db_host ? connectionStringsShared.direct.uri : ''
  const directConnectionString =
    project?.high_availability && directSource
      ? appendHighAvailabilitySslParams(directSource)
      : directSource
  const source =
    method === 'direct'
      ? directConnectionString
      : resolveConnectionString({
          connectionMethod: 'session',
          useSharedPooler: true,
          connectionStringPooler,
        })
  const connectionString = buildTokenConnectionString({
    connectionString: source,
    role,
    projectRef: project?.ref,
    method,
  })
  const isPoolerPending = method === 'session' && supportsSharedPooler && pooler.isPending
  const poolerError = method === 'session' ? pooler.error : null
  const isConnectionPending = isProjectPending || isPoolerPending
  const hasConnectionString = !!connectionString && !poolerError && !isConnectionPending

  return (
    <div
      className={cn(
        'w-full flex flex-col gap-y-2',
        variant === 'editable' && 'mt-3 border-t border-dashed pt-4'
      )}
    >
      <div className="flex flex-col gap-y-2 mb-2">
        <label
          htmlFor={methodId}
          className={cn(
            'text-sm',
            variant === 'read-only' ? 'text-foreground-light' : 'text-foreground'
          )}
        >
          Connection method
        </label>
        <Select
          value={method}
          onValueChange={(value) => {
            if (value === 'direct' || value === 'session') setMethod(value)
          }}
        >
          <SelectTrigger id={methodId}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="direct">Direct connection</SelectItem>
            <SelectItem value="session" disabled={!supportsSharedPooler}>
              Shared pooler (session mode)
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      {poolerError && (
        <AlertError
          subject="Failed to load shared pooler connection"
          error={poolerError}
          projectRef={project?.ref}
        />
      )}
      {isConnectionPending && (
        <p className="text-xs text-foreground-lighter">Loading connection string...</p>
      )}
      {!isConnectionPending && !hasConnectionString && (
        <p className="text-xs text-foreground-lighter">Connection string unavailable.</p>
      )}
      {hasConnectionString && (
        <>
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
            copy
            value={connectionString}
            className="font-mono"
            containerClassName="w-full"
            onCopied={() => toast.success('Connection string copied')}
          />
          <p className="text-xs text-foreground-lighter">
            Replace “[ACCOUNT_ACCESS_TOKEN]” with a token from{' '}
            <InlineLink href="/account/tokens">Access Tokens</InlineLink>. Scope it to this project
            with “Database token access: Read only” or use a full-access token.
          </p>
        </>
      )}
    </div>
  )
}
