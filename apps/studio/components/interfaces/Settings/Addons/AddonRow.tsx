import { ReactNode } from 'react'
import { Button, cn } from 'ui'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

interface AddonRowProps {
  icon: ReactNode
  title: string
  description: string
  /** Muted text after the description, usually a docs link */
  descriptionAction?: ReactNode
  isEnabled: boolean
  /** Short state shown on the right, e.g. "Disabled", "Small", "2 active". Hidden while loading */
  status?: string
  /** Secondary text under the status, e.g. a price. Newlines render as separate lines, with the first line emphasized */
  detail?: string
  action: ReactNode
  /** Shows a placeholder instead of status and detail while the add-on state is loading */
  isLoading?: boolean
  /** Shows a failure message with a retry button instead of status and detail */
  error?: { onRetry: () => void }
}

const AddonDetail = ({ detail }: { detail: string }) => {
  const [firstLine, ...otherLines] = detail.split('\n')

  return (
    <div className="text-xs text-foreground-lighter">
      <div className={cn(otherLines.length > 0 && 'text-foreground-light')}>{firstLine}</div>
      {otherLines.map((line) => (
        <div key={line}>{line}</div>
      ))}
    </div>
  )
}

export const AddonRow = ({
  icon,
  title,
  description,
  descriptionAction,
  isEnabled,
  status,
  detail,
  action,
  isLoading = false,
  error,
}: AddonRowProps) => {
  return (
    <div className="flex items-center gap-3 border-b px-4 py-3 text-sm last:border-b-0">
      <div
        aria-hidden="true"
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-lg border',
          isEnabled
            ? 'border-brand-400 bg-brand-200 text-brand-600'
            : 'bg-surface-100 text-foreground-light'
        )}
      >
        {icon}
      </div>
      <div className="flex-1 space-y-0.5">
        <div className="text-foreground">{title}</div>
        <p className="m-0 text-foreground-light">
          {description} {descriptionAction}
        </p>
      </div>
      <div className="text-right">
        {isLoading && <ShimmeringLoader className="w-24 py-2.5" />}
        {!isLoading && error && (
          <div className="flex items-center justify-end gap-2 text-foreground-lighter">
            <span>Failed to load</span>
            <Button variant="outline" size="tiny" onClick={error.onRetry}>
              Retry
            </Button>
          </div>
        )}
        {!isLoading && !error && (
          <>
            <div className={cn(isEnabled ? 'text-foreground' : 'text-foreground-lighter')}>
              {status}
            </div>
            {detail && <AddonDetail detail={detail} />}
          </>
        )}
      </div>
      <div className="flex min-w-[60px] justify-end">{action}</div>
    </div>
  )
}

interface AddonGroupProps {
  label: string
  children: ReactNode
}

export const AddonGroup = ({ label, children }: AddonGroupProps) => (
  <section className="mt-6 first:mt-0">
    <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-foreground-lighter">
      {label}
    </h3>
    {children}
  </section>
)
