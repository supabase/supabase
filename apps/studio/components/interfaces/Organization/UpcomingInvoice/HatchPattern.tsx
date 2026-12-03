import { useId } from 'react'

/**
 * Diagonal hatching in `color`, the fill of projected values so they're never read as actual.
 * Render inside an SVG `<defs>`.
 */
export const HatchPattern = ({ id, color }: { id: string; color: string }) => (
  <pattern id={id} patternUnits="userSpaceOnUse" width={6} height={6} patternTransform="rotate(45)">
    <rect width={6} height={6} fill={color} fillOpacity={0.12} />
    <line x1={0} y1={0} x2={0} y2={6} stroke={color} strokeWidth={2.5} />
  </pattern>
)

/** An id that's safe in `url(#…)` references, unique to the component instance. */
export const useSvgId = (prefix: string) => `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
