import { Loader2Icon, SquareCodeIcon } from 'lucide-react'
import { type ReactNode } from 'react'

/** Fills a tab that has nothing to show, with what happened and a way forward. */
export const ExplorerTabPlaceholder = ({
  title,
  description,
  children,
}: {
  title: string
  description: string
  /** The action that gets the user out of the dead end. */
  children: ReactNode
}) => (
  <div className="flex h-full flex-col items-center justify-center gap-3 bg-surface-100">
    <SquareCodeIcon className="text-foreground-muted" size={24} />
    <div className="text-center">
      <p className="text-sm font-medium">{title}</p>
      <p className="text-sm text-foreground-lighter">{description}</p>
    </div>
    {children}
  </div>
)

/** Fills a tab while its content loads. `label` names what is loading for screen readers. */
export const ExplorerTabLoading = ({ label }: { label: string }) => (
  <div
    role="status"
    aria-label={label}
    className="flex h-full items-center justify-center bg-surface-100"
  >
    <Loader2Icon
      className="animate-spin text-foreground-muted motion-reduce:animate-none"
      size={18}
    />
  </div>
)
