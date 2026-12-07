import { cn } from 'ui'

// A Launch Week 16 card in miniature: a landscape card with the name top left and a large number
// along the bottom, like the cards people make on the launch week page. Drawn on a 16px grid so it
// stays crisp.
export const LW16CardIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 16 16" aria-hidden="true" className={cn('size-4', className)}>
    <rect
      x="1.5"
      y="3.5"
      width="13"
      height="9"
      rx="1.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    />
    <path d="M3.5 5.5h3.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    <path
      d="M4 7h1v1h-1zM3 8h1v1h-1zM4 8h1v1h-1zM4 9h1v1h-1zM4 10h1v1h-1zM3 11h1v1h-1zM4 11h1v1h-1zM5 11h1v1h-1zM7 7h1v1h-1zM8 7h1v1h-1zM9 7h1v1h-1zM7 8h1v1h-1zM7 9h1v1h-1zM8 9h1v1h-1zM9 9h1v1h-1zM7 10h1v1h-1zM9 10h1v1h-1zM7 11h1v1h-1zM8 11h1v1h-1zM9 11h1v1h-1z"
      fill="currentColor"
      shapeRendering="crispEdges"
    />
  </svg>
)
