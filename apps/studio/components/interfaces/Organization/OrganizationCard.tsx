import { Link } from '@tanstack/react-router'
import { useIsMFAEnabled } from 'common'
import { BoxesIcon, LockIcon, PlusIcon } from 'lucide-react'
import { Fragment, type ReactNode } from 'react'
import { cn, Tooltip, TooltipContent, TooltipTrigger } from 'ui'

import { ActionCard } from '@/components/ui/ActionCard'
import { DynamicLink } from '@/components/ui/DynamicLink'
import PartnerIcon from '@/components/ui/PartnerIcon'
import type { Organization } from '@/data/organizations/organizations-query'
import { useOrgProjectsInfiniteQuery } from '@/data/projects/org-projects-infinite-query'

export const OrganizationCard = ({
  organization,
  href,
  isLink = true,
  className,
  onClick,
  description,
}: {
  organization: Organization
  href?: string
  isLink?: boolean
  className?: string
  onClick?: () => void
  description?: ReactNode
}) => {
  const isUserMFAEnabled = useIsMFAEnabled()
  const isPlatformOrg = organization.plan?.id === 'platform'
  const shouldRenderDefaultDescription = description === undefined
  const { data } = useOrgProjectsInfiniteQuery(
    { slug: organization.slug },
    { enabled: !isPlatformOrg && shouldRenderDefaultDescription }
  )
  const numProjects = data?.pages[0].pagination.count ?? 0
  const isMfaRequired = organization.organization_requires_mfa

  const card = (
    <ActionCard
      bgColor="bg border"
      className={cn(
        'flex items-center min-h-[70px] [&>div]:w-full [&>div]:items-center max-h-min',
        className
      )}
      icon={<BoxesIcon size={18} strokeWidth={1} className="text-foreground" />}
      title={organization.name}
      onClick={onClick}
      description={
        shouldRenderDefaultDescription ? (
          <div className="flex items-center justify-between text-xs text-foreground-light font-sans">
            <div className="flex items-center gap-x-1">
              <span>{organization.plan.name} Plan</span>
              {numProjects > 0 && (
                <>
                  <span className="text-foreground-lighter">·</span>
                  <span>
                    {numProjects} project{numProjects > 1 ? <span>s</span> : ''}
                  </span>
                </>
              )}
            </div>
            <div className="flex items-center gap-x-2">
              <PartnerIcon organization={organization} />
              {isMfaRequired && (
                <Tooltip>
                  <TooltipTrigger className="cursor-default">
                    <LockIcon size={12} />
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className={!isUserMFAEnabled ? 'w-80' : ''}>
                    MFA enforced
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
          </div>
        ) : (
          description
        )
      }
    />
  )

  if (isLink) {
    return (
      <DynamicLink href={href ?? `/org/${organization.slug}`} tabIndex={0}>
        {card}
      </DynamicLink>
    )
  } else {
    return <Fragment>{card}</Fragment>
  }
}

export const CreateOrganizationCard = ({
  params = {},
  label = 'Create new organization',
  onClick,
  disabled,
}: {
  params?: { [key: string]: string }
  label?: string
  onClick?: () => void
  disabled?: boolean
}) => {
  const card = (
    <ActionCard
      bgColor="bg border"
      className={cn(
        'flex items-center min-h-[70px] [&>div]:w-full [&>div]:items-center max-h-min',
        'border-dashed shadow-none transition-colors group-hover:border-default group-hover:bg-surface-200'
      )}
      icon={<PlusIcon size={18} strokeWidth={1} className="text-foreground" />}
      title={label}
    />
  )

  if (onClick) {
    return (
      <button
        type="button"
        tabIndex={disabled ? -1 : 0}
        disabled={disabled}
        onClick={onClick}
        className={cn(
          'group block w-full cursor-pointer text-left disabled:cursor-not-allowed disabled:opacity-50',
          disabled && 'pointer-events-none'
        )}
      >
        {card}
      </button>
    )
  }

  return (
    <Link
      to="/new"
      search={Object.keys(params).length > 0 ? params : undefined}
      className="group block"
    >
      {card}
    </Link>
  )
}
