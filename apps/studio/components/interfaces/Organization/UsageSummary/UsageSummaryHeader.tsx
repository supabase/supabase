import type { PropsWithChildren, ReactNode } from 'react'

interface UsageSummaryHeaderProps {
  subtitle?: string
  /** Sits next to the title, so it takes no extra row. */
  freshness?: ReactNode
  /** Shown on the right on wide screens, e.g. the estimated charges. */
  aside?: ReactNode
}

/** The title with the filters below it (`children`), and an optional aside. */
export const UsageSummaryHeader = ({
  subtitle,
  freshness,
  aside,
  children,
}: PropsWithChildren<UsageSummaryHeaderProps>) => (
  <header className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1 className="text-2xl text-foreground">Usage</h1>
          {freshness}
        </div>
        {subtitle && <p className="text-sm text-foreground-light">{subtitle}</p>}
      </div>
      {children}
    </div>
    {aside}
  </header>
)
