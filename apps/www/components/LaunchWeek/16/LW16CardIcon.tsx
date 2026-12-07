import { cn } from 'ui'

// A Launch Week 16 card in miniature: the name sits top left and a large number runs along the
// bottom, like the cards people make on the launch week page. Drawn on a 16px grid so it stays crisp.
export const LW16CardIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 16 16" aria-hidden="true" className={cn('size-4', className)}>
    <rect
      x="2.5"
      y="1.5"
      width="11"
      height="13"
      rx="1.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    />
    <path d="M4.5 4h4" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    <path
      d="M5 9h1v1h-1zM4 10h1v1h-1zM5 10h1v1h-1zM5 11h1v1h-1zM5 12h1v1h-1zM4 13h1v1h-1zM5 13h1v1h-1zM6 13h1v1h-1zM8 9h1v1h-1zM9 9h1v1h-1zM10 9h1v1h-1zM8 10h1v1h-1zM8 11h1v1h-1zM9 11h1v1h-1zM10 11h1v1h-1zM8 12h1v1h-1zM10 12h1v1h-1zM8 13h1v1h-1zM9 13h1v1h-1zM10 13h1v1h-1z"
      fill="currentColor"
      shapeRendering="crispEdges"
    />
  </svg>
)
