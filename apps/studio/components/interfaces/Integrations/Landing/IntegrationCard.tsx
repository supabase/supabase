import { Link } from '@tanstack/react-router'
import { BadgeCheckIcon } from 'lucide-react'
import { Badge, Card, CardContent, cn } from 'ui'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { IntegrationDefinition } from './Integrations.constants'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'

type IntegrationCardProps = IntegrationDefinition & {
  isInstalled?: boolean
  featured?: boolean
  image?: string
}

const INTEGRATION_CARD_STYLE = cn(
  'w-full h-full bg-surface-100 hover:bg-surface-200 hover:border-strong',
  'border border-border rounded-md ease-out duration-200 transition-all'
)

export const IntegrationLoadingCard = () => {
  return (
    <div className={cn(INTEGRATION_CARD_STYLE, 'pl-5 pr-6 py-3 gap-3 inline-flex h-[110px]')}>
      <div className="w-10 h-10 relative">
        <ShimmeringLoader className="w-full h-full bg-foreground-light border rounded-md" />
      </div>
      <div className="grow basis-0 w-full flex flex-col justify-between items-start gap-y-2">
        <div className="w-full flex-col justify-start items-start gap-y-1 flex">
          <ShimmeringLoader className="w-3/4 py-2.5" />
          <ShimmeringLoader className="w-full py-2.5" />
        </div>
      </div>
    </div>
  )
}

export const IntegrationCard = ({
  id,
  listingId,
  status,
  name,
  icon,
  description,
  isInstalled,
  featured = false,
  image,
}: IntegrationCardProps) => {
  const { data: project } = useSelectedProjectQuery()
  const shouldShowOfficialBadge = !listingId

  if (featured) {
    return (
      <Link
        to="/project/$ref/integrations/$id/$pageId"
        params={{ ref: project?.ref ?? '_', id, pageId: 'overview' }}
        className="h-full"
      >
        <Card className="h-full">
          {/* Full-width image/icon at the top */}
          <div className="w-full h-24 bg-surface-400 rounded-t-md flex items-center justify-center overflow-hidden relative">
            {image ? (
              <img
                src={image}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="w-12 h-12 text-foreground relative">
                {icon({ className: 'w-full h-full text-foreground' })}
              </div>
            )}
          </div>
          <CardContent className="p-6 px-4">
            <div className="flex-col justify-start items-center text-center gap-y-0.5 flex">
              <h3>{name}</h3>
              <p className="text-foreground-light text-sm line-clamp-3">{description}</p>
              <div className="flex items-center gap-x-1 mt-4">
                {status && <Badge variant="warning">{status}</Badge>}
                {shouldShowOfficialBadge && <Badge>Official</Badge>}
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    )
  }

  return (
    <Link
      to="/project/$ref/integrations/$id/$pageId"
      params={{ ref: project?.ref ?? '_', id, pageId: 'overview' }}
      className="h-full"
    >
      <Card className="h-full">
        <CardContent className="flex flex-col p-4 @2xl:p-6 h-full">
          <div className="flex items-start justify-between mb-4">
            <div className="shrink-0 w-10 h-10 relative bg-white border rounded-md flex items-center justify-center">
              {icon()}
            </div>
            {isInstalled && (
              <div className="flex items-center gap-x-1">
                <BadgeCheckIcon size={14} className="text-primary" />
                <span className="text-primary text-xs">Installed</span>
              </div>
            )}
          </div>
          <div className="flex-col justify-start items-start gap-y-0.5 flex flex-1">
            <h3 className="text-foreground text-sm">{name}</h3>

            <p className="text-foreground-light text-xs flex-1">{description}</p>
            <div className="flex items-center gap-x-1 mt-4">
              {status && <Badge variant="warning">{status}</Badge>}
              {shouldShowOfficialBadge && <Badge>Official</Badge>}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
