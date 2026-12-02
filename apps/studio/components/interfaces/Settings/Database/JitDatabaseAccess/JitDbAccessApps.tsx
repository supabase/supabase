import { Link } from '@tanstack/react-router'
import { ArrowUpRightIcon, EyeIcon, MoreVerticalIcon } from 'lucide-react'
import {
  Button,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { OAuthAppAvatar } from '@/components/interfaces/Organization/OAuthApps/OAuthAppAvatar'
import { AlertError } from '@/components/ui/AlertError'
import { NoPermission } from '@/components/ui/NoPermission'
import type { OAuthProjectDatabaseAccessData } from '@/data/oauth-apps/oauth-apps-project-database-access-query'

export function JitDbAccessApps({
  apps,
  organizationSlug,
  isPending,
  error,
  canRead,
  onRetry,
}: {
  apps: OAuthProjectDatabaseAccessData
  organizationSlug?: string
  isPending: boolean
  error: Error | null
  canRead: boolean
  onRetry: () => void
}) {
  return (
    <CardContent className="p-0">
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <div className="flex flex-col gap-y-0.5 mb-0">
          <CardTitle id="token-access-apps">Apps</CardTitle>
          <CardDescription>Apps authorized to use token access to this database.</CardDescription>
        </div>
        {organizationSlug && (
          <Button asChild iconRight={<ArrowUpRightIcon size={14} aria-hidden="true" />}>
            <Link to="/org/$slug/apps" params={{ slug: organizationSlug }} search={{}}>
              OAuth Apps
            </Link>
          </Button>
        )}
      </CardHeader>
      {!canRead && (
        <div className="px-6 pb-4">
          <NoPermission resourceText="view authorized apps" />
        </div>
      )}
      {canRead && isPending && (
        <div role="status" className="px-6 pb-4">
          <span className="sr-only">Loading authorized apps...</span>
          <ShimmeringLoader />
        </div>
      )}
      {canRead && error && (
        <AlertError
          subject="Failed to load authorized apps"
          error={error}
          className="rounded-none border-x-0 border-b-0"
          additionalActions={
            <Button size="tiny" onClick={onRetry}>
              Retry apps
            </Button>
          }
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
            {apps.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3}>
                  <p className="text-sm text-foreground">No apps authorized</p>
                  <p className="text-sm text-foreground-lighter">
                    No apps are authorized to use token access to this database.
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              apps.map((app) => (
                <TableRow key={app.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <OAuthAppAvatar name={app.name} icon={app.icon} />
                      {app.name}
                    </div>
                  </TableCell>
                  <TableCell>{app.access === 'write' ? 'Read and write' : 'Read only'}</TableCell>
                  <TableCell className="text-right">
                    {organizationSlug && (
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
                              <EyeIcon size={14} />
                              View access
                            </Link>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}
    </CardContent>
  )
}
