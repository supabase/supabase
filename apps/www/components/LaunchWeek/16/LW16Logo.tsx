import { cn } from 'ui'

// "LW 16" traced square by square from the Geist Pixel Square font on the launch week page.
// Drawn as one path on a 72 × 19 pixel grid, so the blog doesn't load that font for four characters.
const LW16_PATH =
  'M0 0h2v1h-2zM0 1h2v1h-2zM0 2h2v1h-2zM0 3h2v1h-2zM0 4h2v1h-2zM0 5h2v1h-2zM0 6h2v1h-2zM0 7h2v1h-2zM0 8h2v1h-2zM0 9h2v1h-2zM0 10h2v1h-2zM0 11h2v1h-2zM0 12h2v1h-2zM0 13h2v1h-2zM0 14h2v1h-2zM0 15h2v1h-2zM0 16h2v1h-2zM0 17h12v1h-12zM0 18h12v1h-12zM12 0h2v1h-2zM30 0h2v1h-2zM12 1h2v1h-2zM30 1h2v1h-2zM12 2h2v1h-2zM30 2h2v1h-2zM12 3h2v1h-2zM21 3h2v1h-2zM30 3h2v1h-2zM12 4h2v1h-2zM21 4h2v1h-2zM30 4h2v1h-2zM12 5h2v1h-2zM20 5h4v1h-4zM30 5h2v1h-2zM12 6h2v1h-2zM20 6h4v1h-4zM30 6h2v1h-2zM13 7h2v1h-2zM19 7h2v1h-2zM23 7h2v1h-2zM29 7h2v1h-2zM13 8h2v1h-2zM19 8h2v1h-2zM23 8h2v1h-2zM29 8h2v1h-2zM13 9h2v1h-2zM19 9h2v1h-2zM23 9h2v1h-2zM29 9h2v1h-2zM13 10h2v1h-2zM19 10h2v1h-2zM23 10h2v1h-2zM29 10h2v1h-2zM14 11h2v1h-2zM18 11h2v1h-2zM24 11h2v1h-2zM28 11h2v1h-2zM14 12h2v1h-2zM18 12h2v1h-2zM24 12h2v1h-2zM28 12h2v1h-2zM14 13h2v1h-2zM18 13h2v1h-2zM24 13h2v1h-2zM28 13h2v1h-2zM15 14h4v1h-4zM25 14h4v1h-4zM15 15h4v1h-4zM25 15h4v1h-4zM16 16h2v1h-2zM26 16h2v1h-2zM16 17h2v1h-2zM26 17h2v1h-2zM16 18h2v1h-2zM26 18h2v1h-2zM50 0h2v1h-2zM50 1h2v1h-2zM50 2h2v1h-2zM46 3h6v1h-6zM46 4h6v1h-6zM50 5h2v1h-2zM50 6h2v1h-2zM50 7h2v1h-2zM50 8h2v1h-2zM50 9h2v1h-2zM50 10h2v1h-2zM50 11h2v1h-2zM50 12h2v1h-2zM50 13h2v1h-2zM50 14h2v1h-2zM50 15h2v1h-2zM50 16h2v1h-2zM46 17h9v1h-9zM46 18h9v1h-9zM63 0h6v1h-6zM61 1h10v1h-10zM61 2h2v1h-2zM69 2h2v1h-2zM60 3h2v1h-2zM70 3h2v1h-2zM60 4h2v1h-2zM70 4h2v1h-2zM59 5h2v1h-2zM59 6h2v1h-2zM59 7h2v1h-2zM63 7h6v1h-6zM59 8h2v1h-2zM62 8h8v1h-8zM59 9h3v1h-3zM68 9h3v1h-3zM59 10h2v1h-2zM69 10h2v1h-2zM59 11h2v1h-2zM70 11h2v1h-2zM59 12h2v1h-2zM70 12h2v1h-2zM59 13h2v1h-2zM70 13h2v1h-2zM59 14h2v1h-2zM70 14h2v1h-2zM60 15h2v1h-2zM69 15h2v1h-2zM60 16h3v1h-3zM68 16h3v1h-3zM61 17h9v1h-9zM63 18h5v1h-5z'

export const LW16Logo = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 72 19"
    fill="currentColor"
    shapeRendering="crispEdges"
    role="img"
    aria-label="Launch Week 16"
    className={cn('h-5 w-auto', className)}
  >
    <path d={LW16_PATH} />
  </svg>
)
