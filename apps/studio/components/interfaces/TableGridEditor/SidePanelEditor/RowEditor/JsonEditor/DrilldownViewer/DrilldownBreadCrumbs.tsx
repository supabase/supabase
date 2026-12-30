import { ChevronRightIcon, HomeIcon } from 'lucide-react'

interface DrilldownBreadCrumbsProps {
  breadcrumbs: readonly string[]
  onSelectBreadcrumb: (path: string[]) => void
}

export const DrilldownBreadCrumbs = ({
  breadcrumbs,
  onSelectBreadcrumb,
}: DrilldownBreadCrumbsProps) => {
  return (
    <nav aria-label="JSON path" className="flex items-center space-x-2">
      <button
        type="button"
        tabIndex={0}
        aria-label="Back to JSON root"
        className="cursor-pointer focus-ring"
        onClick={() => onSelectBreadcrumb([])}
      >
        <HomeIcon size={16} strokeWidth={2} />
      </button>
      {breadcrumbs.map((crumb, index) => {
        const path = breadcrumbs.slice(0, index + 1)
        return (
          <div className="flex items-center space-x-2" key={JSON.stringify(path)}>
            <ChevronRightIcon size={16} strokeWidth={2} />
            {index === breadcrumbs.length - 1 ? (
              <span aria-current="location" className="font-mono text-xs">
                {crumb}
              </span>
            ) : (
              <button
                type="button"
                tabIndex={0}
                className="cursor-pointer focus-ring font-mono text-xs"
                onClick={() => onSelectBreadcrumb(path)}
              >
                {crumb}
              </button>
            )}
          </div>
        )
      })}
    </nav>
  )
}
