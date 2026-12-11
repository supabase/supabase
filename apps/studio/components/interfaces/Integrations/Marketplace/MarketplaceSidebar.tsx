import { Link } from '@tanstack/react-router'
import { useParams } from 'common'
import { ArrowUpRightIcon, BookOpenIcon, LayoutGridIcon, PlusSquareIcon } from 'lucide-react'
import { cn } from 'ui'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { useInstalledIntegrations } from '@/components/interfaces/Integrations/Landing/useInstalledIntegrations'
import { RAIL_INTEGRATIONS } from '@/components/layouts/Navigation/NavigationBar/NavigationBar.utils'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { useRoutePattern } from '@/hooks/misc/useRoutePattern'
import { DOCS_URL } from '@/lib/constants'

const sectionLabelCls =
  'px-3 pt-4 pb-1.5 font-mono text-xs uppercase tracking-wider text-foreground-lighter'

interface SidebarLinkProps {
  href: string
  active?: boolean
  icon?: React.ReactNode
  label: React.ReactNode
  count?: number | string
  className?: string
}

const SidebarLink = ({ href, active, icon, label, count, className }: SidebarLinkProps) => (
  <DynamicLink
    href={href}
    className={cn(
      'flex items-center justify-between rounded px-3 py-1 text-sm',
      'text-foreground-light hover:bg-surface-200 hover:text-foreground',
      active && 'bg-surface-200 text-foreground',
      className
    )}
  >
    <span className="flex min-w-0 items-center gap-2">
      <span className="text-foreground-lighter">{icon}</span>
      {label}
    </span>
    {count !== undefined && (
      <span className="font-mono text-xs text-foreground-lighter">{count}</span>
    )}
  </DynamicLink>
)

const HELP_LINKS: Array<{ icon: React.ReactNode; label: string; href: string }> = [
  {
    icon: <BookOpenIcon className="text-foreground-lighter" size={13} />,
    label: 'Integrations docs',
    href: `${DOCS_URL}/guides/integrations`,
  },
  {
    icon: <PlusSquareIcon className="text-foreground-lighter" size={13} />,
    label: 'Build an integration',
    href: `${DOCS_URL}/guides/integrations/build-a-supabase-oauth-integration`,
  },
]

export const MarketplaceProductMenu = () => {
  const routePattern = useRoutePattern()
  const { ref, id: activeIntegrationId, type, source } = useParams()

  const { installedIntegrations: allInstalled, isLoading } = useInstalledIntegrations()
  // The ones the rail already lists sit there instead
  const installedIntegrations = allInstalled.filter(
    (integration) => !RAIL_INTEGRATIONS.some(({ id }) => id === integration.id)
  )

  const baseHref = `/project/${ref}/integrations`
  const isDiscoverActive = routePattern === '/project/$ref/integrations' && !type && !source

  return (
    <div className="flex flex-col gap-y-0.5 overflow-y-auto my-4 md:px-3 w-full">
      <SidebarLink
        href={baseHref}
        active={isDiscoverActive}
        icon={<LayoutGridIcon size={13} />}
        label="Explore all"
      />

      {isLoading ? (
        <>
          <div className={sectionLabelCls}>Installed</div>
          <div className="space-y-1">
            <ShimmeringLoader />
            <ShimmeringLoader />
            <ShimmeringLoader />
          </div>
        </>
      ) : installedIntegrations.length > 0 ? (
        <>
          <div className={sectionLabelCls}>Installed · {installedIntegrations.length}</div>
          {installedIntegrations.map((integration) => {
            const isActive = activeIntegrationId === integration.id
            return (
              <Link
                key={integration.id}
                to="/project/$ref/integrations/$id/$pageId"
                params={{ ref: ref ?? '_', id: integration.id, pageId: 'overview' }}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-2 rounded px-3 py-1 text-sm',
                  'text-foreground-light hover:bg-surface-200 hover:text-foreground',
                  isActive && 'bg-surface-200 text-foreground'
                )}
              >
                <span className="relative flex h-[18px] w-[18px] shrink-0 items-center justify-center overflow-hidden rounded-xs border bg-white">
                  {integration.icon({ className: 'p-0.5' })}
                </span>
                <span className="truncate">{integration.name}</span>
              </Link>
            )
          })}
        </>
      ) : null}

      <div className={sectionLabelCls}>Resources</div>
      {HELP_LINKS.map(({ icon, label, href }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded px-3 py-1 text-sm text-foreground-light hover:bg-surface-200 hover:text-foreground"
        >
          <span className="flex items-center gap-2">
            {icon}
            {label}
          </span>
          <ArrowUpRightIcon size={11} className="opacity-50" />
        </a>
      ))}
    </div>
  )
}
