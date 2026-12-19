import type { PropsWithChildren } from 'react'

// a portal renders only after hydration, so a page puts its rail over the rail column of the layout
export const RightRail = ({ children }: PropsWithChildren) => (
  <div className="fixed top-(--header-height) right-0 bottom-0 hidden w-(--docs-side-column-width) flex-col border-l border-transparent lg:flex">
    {children}
  </div>
)
