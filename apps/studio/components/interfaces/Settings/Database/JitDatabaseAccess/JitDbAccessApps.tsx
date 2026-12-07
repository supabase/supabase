import { Link } from '@tanstack/react-router'
import { useFlag } from 'common'
import { ArrowUpRightIcon, ExternalLinkIcon, MoreVerticalIcon } from 'lucide-react'
import {
  Button,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'ui'

import { OAuthAppAvatar } from '@/components/interfaces/Organization/OAuthApps/OAuthAppAvatar'
import { AlertError } from '@/components/ui/AlertError'
import { NoPermission } from '@/components/ui/NoPermission'
import type { OAuthProjectDatabaseAccessData } from '@/data/oauth-apps/oauth-apps-project-database-access-query'
import type { StudioError } from '@/lib/errors/studio-errors'

export function JitDbAccessApps({
  apps,
  organizationSlug,
  isPending,
  error,
  canRead,
}: {
  apps: OAuthProjectDatabaseAccessData
  organizationSlug?: string
  isPending: boolean
  error: StudioError | null
  canRead: boolean
}) {
  const isScopedOAuthManageEnabled = useFlag('enableScopedOAuthManage')

  // [Joshen] Seemingly a permissions mismatch with API
  // API correctly returns 403 in this case, but our perms check is returning true despite the same check
  const permissionsError = error?.code === 403

  if (isPending || (canRead && !error && apps.length === 0)) return null

  return (
    <CardContent className="p-0">
      <CardHeader
        className={cn(
          'bg flex flex-row items-center justify-between gap-2',
          canRead && error && !permissionsError && 'border-b-0'
        )}
      >
        <div className="flex flex-col gap-y-0.5 mb-0">
          <CardTitle id="token-access-apps">OAuth apps</CardTitle>
          <CardDescription>
            OAuth apps authorized to use token access to this database.
          </CardDescription>
        </div>
        {organizationSlug && (
          <Button asChild iconRight={<ArrowUpRightIcon size={14} aria-hidden="true" />}>
            <Link to="/org/$slug/apps" params={{ slug: organizationSlug }} search={{}}>
              OAuth Apps
            </Link>
          </Button>
        )}
      </CardHeader>

      {(!canRead || permissionsError) && (
        <NoPermission className="border-0 rounded-none" resourceText="view authorized apps" />
      )}

      {canRead && error && !permissionsError && (
        <AlertError
          subject="Failed to load authorized apps"
          error={error}
          className="rounded-none border-x-0 border-b-0"
        />
      )}
      {canRead && !isPending && !error && (
        <Table aria-labelledby="token-access-apps">
          <TableHeader className="[&>tr]:bg-background">
            <TableRow>
              <TableHead>App</TableHead>
              <TableHead>Access level</TableHead>
              <TableHead className="w-1">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {apps.map((app) => (
              <TableRow key={app.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <OAuthAppAvatar name={app.name} icon={app.icon} />
                    {app.name}
                  </div>
                </TableCell>
                <TableCell>{app.access === 'write' ? 'Read and write' : 'Read only'}</TableCell>
                <TableCell className="text-right">
                  {organizationSlug && isScopedOAuthManageEnabled && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          icon={<MoreVerticalIcon />}
                          className="px-1"
                          aria-label={`Manage ${app.name}`}
                        />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" side="bottom" className="w-40">
                        <DropdownMenuItem asChild className="gap-x-2">
                          <Link
                            to="/org/$slug/apps"
                            params={{ slug: organizationSlug }}
                            search={{ access_app: app.id }}
                          >
                            <ExternalLinkIcon size={14} />
                            View access
                          </Link>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </CardContent>
  )
}
